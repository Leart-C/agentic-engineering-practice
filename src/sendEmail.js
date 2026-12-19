// TODO: replace with real email provider (SendGrid, SES, etc.)

/**
 * @description Simulates sending an email by logging its recipient and subject to the console.
 * @param {Object} message - Email to send.
 * @param {string} message.to - Recipient's email address.
 * @param {string} message.subject - Subject line.
 * @param {string} message.body - Email text, which is currently unused.
 * @returns {Promise<{sent: boolean, to: string, subject: string}>} Resolves to a confirmation with the recipient and subject.
 */
function sendEmail({ to, subject, body }) {
  console.log('[EMAIL] Sending to:', to, '| Subject:', subject);
  return Promise.resolve({ sent: true, to, subject });
}

module.exports = { sendEmail };
