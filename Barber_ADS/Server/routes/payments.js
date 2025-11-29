const express = require('express');
const router = express.Router();
const stripe = require('../config/stripe');
const paypal = require('../config/paypal');
const { supabase } = require('../config/supabase');

// Create Stripe checkout session
router.post('/stripe/create-checkout', async (req, res) => {
    try {
        const { plan_id, tenant_id } = req.body;

        // Get plan details
        const { data: plan } = await supabase
            .from('plans')
            .select('*')
            .eq('id', plan_id)
            .single();

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: plan.currency || 'usd',
                    product_data: {
                        name: plan.name,
                        description: plan.description,
                    },
                    unit_amount: plan.price * 100, // Stripe uses cents
                },
                quantity: 1,
            }],
            mode: 'subscription',
            success_url: `${process.env.CLIENT_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.CLIENT_URL}/cancel`,
            metadata: {
                tenant_id,
                plan_id
            }
        });

        res.json({ success: true, sessionId: session.id, url: session.url });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Stripe webhook
router.post('/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];

    try {
        const event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );

        if (event.type === 'checkout.session.completed') {
            const session = event.data.object;

            // Update tenant subscription
            await supabase
                .from('subscriptions')
                .insert([{
                    tenant_id: session.metadata.tenant_id,
                    plan_id: session.metadata.plan_id,
                    stripe_subscription_id: session.subscription,
                    status: 'active'
                }]);
        }

        res.json({ received: true });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
});

// Create PayPal payment
router.post('/paypal/create-payment', async (req, res) => {
    try {
        const { plan_id, tenant_id } = req.body;

        // Get plan details
        const { data: plan } = await supabase
            .from('plans')
            .select('*')
            .eq('id', plan_id)
            .single();

        const create_payment_json = {
            intent: 'sale',
            payer: {
                payment_method: 'paypal'
            },
            redirect_urls: {
                return_url: `${process.env.CLIENT_URL}/paypal/success`,
                cancel_url: `${process.env.CLIENT_URL}/paypal/cancel`
            },
            transactions: [{
                item_list: {
                    items: [{
                        name: plan.name,
                        sku: plan_id,
                        price: plan.price.toString(),
                        currency: plan.currency || 'USD',
                        quantity: 1
                    }]
                },
                amount: {
                    currency: plan.currency || 'USD',
                    total: plan.price.toString()
                },
                description: plan.description
            }]
        };

        paypal.payment.create(create_payment_json, function (error, payment) {
            if (error) {
                throw error;
            } else {
                const approvalUrl = payment.links.find(link => link.rel === 'approval_url').href;
                res.json({ success: true, approvalUrl, paymentId: payment.id });
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Execute PayPal payment
router.post('/paypal/execute-payment', async (req, res) => {
    try {
        const { paymentId, PayerID, tenant_id, plan_id } = req.body;

        const execute_payment_json = {
            payer_id: PayerID
        };

        paypal.payment.execute(paymentId, execute_payment_json, async function (error, payment) {
            if (error) {
                throw error;
            } else {
                // Update tenant subscription
                await supabase
                    .from('subscriptions')
                    .insert([{
                        tenant_id,
                        plan_id,
                        paypal_payment_id: paymentId,
                        status: 'active'
                    }]);

                res.json({ success: true, payment });
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
