const twilio = require('twilio');

// Initialize with fallbacks to prevent startup crashes if env vars are not yet set by user
const accountSid = process.env.TWILIO_ACCOUNT_SID || 'AC_PLACEHOLDER';
const authToken = process.env.TWILIO_AUTH_TOKEN || 'AUTH_PLACEHOLDER';
const fromPhone = process.env.TWILIO_PHONE_NUMBER || '+1234567890'; 
// WhatsApp format often requires 'whatsapp:+123...'

let client = null;

try {
  // Only create client if they put something in the placeholder
  if (accountSid !== 'AC_PLACEHOLDER') {
    client = new twilio(accountSid, authToken);
  }
} catch (error) {
  console.warn('⚠️ Twilio Client initialization skipped (Missing credentials in .env)');
}

/**
 * Dispatches automated accountability SMS or WhatsApp alerts.
 * @param {string} toPhone - User phone number from db 
 * @param {string} messageBody - The content alert text
 */
const sendAccountabilityAlert = async (toPhone, messageBody) => {
  if (!client) {
    console.log(`[SIMULATED MSG] 📱 To: ${toPhone} | MSG: ${messageBody}`);
    console.log('💡 Hint: Add real TWILIO_ACCOUNT_SID to server/.env to convert this output to real phone messages.');
    return { success: true, simulated: true };
  }

  try {
    const response = await client.messages.create({
      body: messageBody,
      to: toPhone, // Use 'whatsapp:' prefix here if routing to WhatsApp sandbox
      from: fromPhone
    });
    console.log(`✅ [Twilio Success] Message SID: ${response.sid}`);
    return { success: true, sid: response.sid };
  } catch (error) {
    console.error('❌ [Twilio ERROR]:', error.message);
    return { success: false, error: error.message };
  }
};

module.exports = { sendAccountabilityAlert };
