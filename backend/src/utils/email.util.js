/**
 * Utilitaire d'envoi d'emails
 * Gère l'envoi d'emails avec Nodemailer
 */

const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');
const handlebars = require('handlebars');

/**
 * Crée un transporteur Nodemailer
 * @returns {Object} - Transporteur Nodemailer configuré
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_PORT === '465', // true pour le port 465, false pour les autres ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

/**
 * Charge et compile un template d'email
 * @param {string} templateName - Nom du template à charger
 * @returns {Function} - Template compilé
 */
const loadTemplate = (templateName) => {
  const templatePath = path.join(__dirname, '../templates/emails', `${templateName}.html`);
  
  // Si le template n'existe pas, utiliser un template par défaut
  if (!fs.existsSync(templatePath)) {
    return handlebars.compile(`
      <h1>{{title}}</h1>
      <p>Bonjour {{name}},</p>
      <p>{{message}}</p>
      <p>Cordialement,<br>L'équipe DIYFeed</p>
    `);
  }
  
  const templateSource = fs.readFileSync(templatePath, 'utf8');
  return handlebars.compile(templateSource);
};

/**
 * Envoie un email
 * @param {Object} options - Options d'envoi
 * @param {string} options.to - Destinataire
 * @param {string} options.subject - Sujet de l'email
 * @param {string} options.template - Nom du template à utiliser
 * @param {Object} options.context - Contexte pour le template
 * @param {Array} options.attachments - Pièces jointes
 * @returns {Promise<Object>} - Résultat de l'envoi
 */
const sendEmail = async (options) => {
  try {
    const { to, subject, template, context, attachments = [] } = options;
    
    // Créer le transporteur
    const transporter = createTransporter();
    
    // Charger et compiler le template
    const compiledTemplate = loadTemplate(template);
    
    // Générer le HTML avec le contexte
    const html = compiledTemplate({
      ...context,
      title: subject
    });
    
    // Configurer l'email
    const mailOptions = {
      from: process.env.SMTP_FROM || '"DIYFeed" <noreply@diyfeed.com>',
      to,
      subject,
      html,
      attachments
    };
    
    // Envoyer l'email
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email envoyé: ${info.messageId}`);
    
    return info;
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'email:', error);
    
    // En développement, ne pas bloquer le processus si l'email échoue
    if (process.env.NODE_ENV === 'development') {
      console.log('Email qui aurait été envoyé:', options);
      return { fake: true, message: 'Email non envoyé en développement' };
    }
    
    throw error;
  }
};

module.exports = {
  sendEmail
};
