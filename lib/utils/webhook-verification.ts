import crypto from 'crypto';
import { gameshiftConfig } from '@/config/gameshift.config';

export function verifyWebhookSignature(req: any): boolean {
  try {
    const signatureHeader = req.headers['webhook-signature'];
    const webhookId = req.headers['webhook-id'];
    const timestamp = req.headers['webhook-timestamp'];

    if (!signatureHeader || !webhookId || !timestamp) {
      console.log('Missing webhook headers:', { 
        signature: !!signatureHeader, 
        webhookId: !!webhookId, 
        timestamp: !!timestamp 
      });
      return false;
    }

    // Extract the actual signature from the header
    // Gameshift sends signatures in format: "v1,<base64_signature>"
    let signature = signatureHeader;
    if (signatureHeader.startsWith('v1,')) {
      signature = signatureHeader.substring(3); // Remove "v1," prefix
    }

    // Create the signed content
    const signedContent = `${webhookId}.${timestamp}.${JSON.stringify(req.body)}`;
    
    // Create expected signature (base64 encoded)
    const expectedSignature = crypto
      .createHmac('sha256', gameshiftConfig.webhookSecret)
      .update(signedContent)
      .digest('base64');

    // Both signatures should be base64 strings
    // Compare them using timing-safe comparison
    // Convert both to buffers for comparison
    const receivedSignatureBuffer = Buffer.from(signature, 'base64');
    const expectedSignatureBuffer = Buffer.from(expectedSignature, 'base64');

    // timingSafeEqual requires buffers of the same length
    if (receivedSignatureBuffer.length !== expectedSignatureBuffer.length) {
      console.log('Signature length mismatch:', {
        received: receivedSignatureBuffer.length,
        expected: expectedSignatureBuffer.length,
        receivedSig: signature.substring(0, 20) + '...',
        expectedSig: expectedSignature.substring(0, 20) + '...',
        originalHeader: signatureHeader.substring(0, 20) + '...',
      });
      return false;
    }

    return crypto.timingSafeEqual(receivedSignatureBuffer, expectedSignatureBuffer);
  } catch (error) {
    console.error('Webhook verification error:', error);
    return false;
  }
}

