// Mock payment gateway service
class PaymentProcessor {
    static async processPayment(paymentData) {
        try {
            // Simulate payment processing delay
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Mock payment logic
            const isSuccessful = Math.random() > 0.1; // 90% success rate
            
            const response = {
                success: isSuccessful,
                transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                gatewayTransactionId: `gw_${Date.now()}`,
                amount: paymentData.amount,
                currency: paymentData.currency,
                paymentMethod: paymentData.paymentMethod,
                timestamp: new Date().toISOString()
            };

            if (isSuccessful) {
                response.message = 'Payment processed successfully';
                response.authorizationCode = `auth_${Math.random().toString(36).substr(2, 8)}`;
            } else {
                response.message = 'Payment declined';
                response.errorCode = 'INSUFFICIENT_FUNDS';
                response.errorMessage = 'Insufficient funds in account';
            }

            return response;

        } catch (error) {
            return {
                success: false,
                message: 'Payment gateway error',
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }

    static async processRefund(payment) {
        try {
            // Simulate refund processing delay
            await new Promise(resolve => setTimeout(resolve, 500));

            // Mock refund logic
            const isSuccessful = Math.random() > 0.05; // 95% success rate for refunds
            
            const response = {
                success: isSuccessful,
                refundId: `rfnd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                originalTransactionId: payment.transactionId,
                amount: payment.amount,
                currency: payment.currency,
                timestamp: new Date().toISOString()
            };

            if (isSuccessful) {
                response.message = 'Refund processed successfully';
            } else {
                response.message = 'Refund failed';
                response.errorCode = 'REFUND_NOT_ALLOWED';
                response.errorMessage = 'Refund not allowed for this transaction';
            }

            return response;

        } catch (error) {
            return {
                success: false,
                message: 'Refund gateway error',
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }

    static async verifyPayment(transactionId) {
        try {
            // Mock payment verification
            await new Promise(resolve => setTimeout(resolve, 300));

            return {
                verified: true,
                transactionId: transactionId,
                status: 'completed',
                timestamp: new Date().toISOString()
            };

        } catch (error) {
            return {
                verified: false,
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }
}

module.exports = PaymentProcessor;