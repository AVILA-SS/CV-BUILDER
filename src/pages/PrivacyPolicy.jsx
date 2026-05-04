import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Shield, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const translations = {
    en: {
        title: 'Privacy Policy',
        lastUpdated: 'Last Updated: February 2026',
        sections: [
            {
                title: '1. Introduction',
                content: 'Welcome to CV Builder PWA. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our application and use our services. We are committed to protecting your personal data and your right to privacy.'
            },
            {
                title: '2. Information We Collect',
                content: 'We collect personal information that you voluntarily provide to us when you register on the application, express an interest in obtaining information about us or our products and services, or otherwise when you contact us.\n\nThe personal information that we collect depends on the context of your interactions with us and the application, the choices you make and the products and features you use. The personal information we collect may include the following:\n- Personal Data: Name, email address, phone number, physical address, profile photos.\n- Professional Data: Work experience, education history, skills, languages, and any other information you include in your CV.\n- Payment Data: We collect data necessary to process your payment if you make purchases, such as your payment instrument number and the security code associated with your payment instrument. All payment data is stored by our payment processor (e.g., Stripe).'
            },
            {
                title: '3. How We Use Your Information',
                content: 'We use personal information collected via our app for a variety of business purposes described below. We process your personal information for these purposes in reliance on our legitimate business interests, in order to enter into or perform a contract with you, with your consent, and/or for compliance with our legal obligations.\n- To facilitate account creation and logon process.\n- To provide, operate, and maintain our services.\n- To improve, personalize, and expand our services, including AI-driven insights and features (we utilize third-party AI services like Google Gemini to process your CV data for tailoring, coaching, and parsing features).\n- To process your payments and manage your subscriptions.\n- To integrate with third-party platforms (such as LinkedIn) when you explicitly authorize us to do so.'
            },
            {
                title: '4. Sharing Your Information',
                content: 'We only share information with your consent, to comply with laws, to provide you with services, to protect your rights, or to fulfill business obligations.\n- AI Processors: We share excerpts of your CV data with AI models (e.g., Google Gemini) solely to provide features like AI Import, AI Coach, AI Tailoring, and Cover Letter generation. We do not allow these third-party AI providers to use your personal data to train their fundamental models unless explicitly stated.\n- Cloud Storage: Your CV data is securely stored on our cloud infrastructure (e.g., Firebase/Google Cloud).\n- Payment Processors: Your payment information is securely shared with and processed by our payment gateway providers.'
            },
            {
                title: '5. Your Data Rights',
                content: 'Depending on your location (e.g., GDPR in Europe, CCPA in California), you may have the following rights regarding your personal data:\n- The right to access, update or to delete the information we have on you.\n- The right of rectification.\n- The right to object.\n- The right of restriction.\n- The right to data portability.\n- The right to withdraw consent.\n\nYou can exercise these rights directly within your account settings or by contacting our support team.'
            },
            {
                title: '6. Data Security',
                content: 'We have implemented appropriate technical and organizational security measures designed to protect the security of any personal information we process. However, despite our safeguards and efforts to secure your information, no electronic transmission over the Internet or information storage technology can be guaranteed to be 100% secure.'
            },
            {
                title: '7. Policy Updates',
                content: 'We may update this privacy policy from time to time. The updated version will be indicated by an updated "Revised" date and the updated version will be effective as soon as it is accessible. We encourage you to review this privacy policy frequently to be informed of how we are protecting your information.'
            },
            {
                title: '8. Contact Us',
                content: 'If you have questions or comments about this policy, you may email us at privacy@cvbuilder.app or by post to our legal entity address.'
            }
        ]
    },
    es: {
        title: 'Política de Privacidad',
        lastUpdated: 'Última actualización: Febrero 2026',
        sections: [
            {
                title: '1. Introducción',
                content: 'Bienvenido a CV Builder PWA. Esta Política de Privacidad explica cómo recopilamos, usamos, divulgamos y protegemos su información cuando visita nuestra aplicación y utiliza nuestros servicios. Estamos comprometidos a proteger sus datos personales.'
            },
            {
                title: '2. Información que Recopilamos',
                content: 'Recopilamos información personal que usted nos proporciona voluntariamente al registrarse, expresar interés en adquirir nuestros productos, o al contactarnos.\n\nLa información incluye:\n- Datos Personales: Nombre, correo, teléfono, dirección, fotos.\n- Datos Profesionales: Experiencia, educación, habilidades e idiomas incluidos en su CV.\n- Datos de Pago: Detalles procesados a través de pasarelas seguras (ej. Stripe) para suscripciones Premium.'
            },
            {
                title: '3. Uso de la Información',
                content: 'Usamos su información para:\n- Facilitar la creación de su cuenta.\n- Operar y mantener la plataforma.\n- Brindar funciones impulsadas por Inteligencia Artificial (utilizamos servicios de terceros como Google Gemini para adaptar, analizar e importar su CV).\n- Procesar pagos.\n- Sincronizar con redes como LinkedIn bajo su autorización explícita.'
            },
            {
                title: '4. Compartir Información',
                content: 'Solo compartimos información con:\n- Procesadores de IA (ej. Google Gemini) estrictamente para generar contenido para su CV. Sus datos no se utilizan para entrenar modelos públicos.\n- Almacenamiento en la Nube (ej. Firebase).\n- Pasarelas de Pago.'
            },
            {
                title: '5. Sus Derechos',
                content: 'Bajo normativas como el RGPD o CCPA, tiene derecho a acceder, rectificar, eliminar, limitar el procesamiento u oponerse al mismo. Puede ejercer estos derechos en los ajustes de su cuenta o contactándonos.'
            },
            {
                title: '6. Seguridad',
                content: 'Implementamos medidas técnicas y organizativas para proteger su información. Aunque nos esforzamos por proteger sus datos, ninguna transmisión por Internet es 100% segura.'
            },
            {
                title: '7. Actualizaciones',
                content: 'Podemos actualizar esta política ocasionalmente. La versión actualizada tendrá una nueva fecha de "Última actualización".'
            },
            {
                title: '8. Contacto',
                content: 'Para preguntas sobre esta política, escriba a privacy@cvbuilder.app.'
            }
        ]
    },
    it: {
        title: 'Informativa sulla Privacy',
        lastUpdated: 'Ultimo aggiornamento: Febbraio 2026',
        sections: [
            {
                title: '1. Introduzione',
                content: 'Benvenuti in CV Builder PWA. Questa Informativa sulla Privacy spiega come raccogliamo, utilizziamo, divulghiamo e salvaguardiamo le tue informazioni. Siamo impegnati a proteggere i tuoi dati personali in conformità al GDPR.'
            },
            {
                title: '2. Informazioni Raccolte',
                content: 'Raccogliamo informazioni personali fornite volontariamente:\n- Dati anagrafici e di contatto (nome, email, telefono).\n- Dati professionali inseriti nel CV.\n- Dati di pagamento per l\'acquisto di piani Premium, elaborati da servizi terzi (es. Stripe).'
            },
            {
                title: '3. Uso delle Informazioni',
                content: 'Utilizziamo i dati per gestire l\'account, erogare i servizi, processare pagamenti e ottimizzare le funzionalità basate sull\'IA (tramite partner come Google Gemini per revisione e autocompilazione del CV).'
            },
            {
                title: '4. Condivisione',
                content: 'Condividiamo i dati solo con fornitori essenziali (Cloud, Pagamenti, API di Intelligenza Artificiale). Garantiamo che l\'IA non utilizza i tuoi dati personali per l\'addestramento di modelli globali.'
            },
            {
                title: '5. I tuoi diritti',
                content: 'Hai il diritto di accedere, rettificare, cancellare, limitare o opporti al trattamento dei tuoi dati. Puoi esportarli o eliminare l\'account in qualsiasi momento.'
            },
            {
                title: '6. Sicurezza',
                content: 'Adottiamo rigorose misure di sicurezza informatica. Tuttavia, nessuna tecnologia è infallibile al 100%.'
            },
            {
                title: '7. Modifiche',
                content: 'Ci riserviamo il diritto di aggiornare questo documento. Ti invitiamo a consultarlo regolarmente.'
            },
            {
                title: '8. Contatti',
                content: 'Per qualsiasi richiesta in ambito privacy, contattaci a privacy@cvbuilder.app.'
            }
        ]
    },
    fr: {
        title: 'Politique de Confidentialité',
        lastUpdated: 'Dernière mise à jour : Février 2026',
        sections: [
            {
                title: '1. Introduction',
                content: 'Bienvenue sur CV Builder PWA. Cette politique de confidentialité explique comment nous collectons, utilisons, divulguons et protégeons vos informations. Nous nous engageons à respecter le RGPD et à protéger vos données.'
            },
            {
                title: '2. Informations collectées',
                content: 'Nous collectons :\n- Données personnelles : nom, email, téléphone.\n- Données professionnelles : tout ce qui est inclus dans votre CV.\n- Données de facturation sécurisées pour nos plans Premium.'
            },
            {
                title: '3. Utilisation des données',
                content: 'Ces données servent à :\n- Gérer votre compte et stocker vos CV.\n- Générer des suggestions et importer via nos partenaires IA (ex. Google Gemini).\n- Assurer le suivi de votre facturation.'
            },
            {
                title: '4. Partage',
                content: 'Vos données sont partagées uniquement pour : le bon fonctionnement des IA génératives (les données ne sont pas utilisées pour l\'entraînement public), le stockage cloud sécurisé, et le paiement.'
            },
            {
                title: '5. Vos droits',
                content: 'Vous disposez d\'un droit d\'accès, de rectification, d\'effacement et de portabilité de vos données. Modifiez vos informations ou supprimez votre compte depuis les paramètres.'
            },
            {
                title: '6. Sécurité',
                content: 'Des mesures strictes de sécurité sont mises en place, bien que le risque zéro n\'existe pas.'
            },
            {
                title: '7. Mises à jour',
                content: 'Cette politique sera révisée périodiquement.'
            },
            {
                title: '8. Contact',
                content: 'Pour toute question : privacy@cvbuilder.app.'
            }
        ]
    },
    pt: {
        title: 'Política de Privacidade',
        lastUpdated: 'Última atualização: Fevereiro 2026',
        sections: [
            {
                title: '1. Introdução',
                content: 'Bem-vindo ao CV Builder PWA. Esta Política de Privacidade explica como protegemos, utilizamos e recolhemos os seus dados.'
            },
            {
                title: '2. Dados Recolhidos',
                content: 'Coletamos:\n- Informações de perfil (nome, email, contato).\n- Conteúdo do seu currículo (experiência, formação).\n- Informações financeiras processadas por plataformas seguras para assinaturas Premium.'
            },
            {
                title: '3. Finalidade',
                content: 'Usamos os seus dados para manter sua conta, fornecer nossos serviços na nuvem e aprimorar funcionalidades com Inteligência Artificial (como análise e otimização de CV através do Google Gemini).'
            },
            {
                title: '4. Partilha de Dados',
                content: 'Partilhamos dados apenas com os fornecedores estritamente necessários (servidores na nuvem, pasarelas de pagamento e APIs de IA). Os dados enviados à IA não treinam modelos públicos.'
            },
            {
                title: '5. Direitos do Usuário',
                content: 'Você tem o direito de aceder, corrigir, apagar e exportar os seus dados. Gerencie tudo nas definições da sua conta.'
            },
            {
                title: '6. Segurança',
                content: 'Aplicamos medidas técnicas para garantir a segurança dos dados, embora nenhuma rede seja 100% invulnerável.'
            },
            {
                title: '7. Atualizações',
                content: 'Esta política pode ser atualizada ocasionalmente.'
            },
            {
                title: '8. Contacto',
                content: 'Dúvidas? privacy@cvbuilder.app'
            }
        ]
    }
};

const PrivacyPolicy = () => {
    const { language } = useLanguage();
    const navigate = useNavigate();

    // Fallback to english if translation missing
    const content = translations[language] || translations.en;

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 transition-colors mb-8 font-medium"
                >
                    <ArrowLeft size={20} />
                    Volver / Back
                </button>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 md:p-12">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
                            <Shield size={32} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">{content.title}</h1>
                            <p className="text-slate-500 mt-1">{content.lastUpdated}</p>
                        </div>
                    </div>

                    <div className="space-y-8 mt-10">
                        {content.sections.map((section, index) => (
                            <div key={index}>
                                <h2 className="text-xl font-bold text-slate-800 mb-3">{section.title}</h2>
                                <div className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                                    {section.content}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
