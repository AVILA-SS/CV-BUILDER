import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { FileText, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const translations = {
    en: {
        title: 'Terms of Service',
        lastUpdated: 'Last Updated: February 2026',
        sections: [
            {
                title: '1. Acceptance of Terms',
                content: 'By accessing and using CV Builder PWA ("the Application"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.'
            },
            {
                title: '2. Service Description',
                content: 'CV Builder PWA is a cloud-based resume building and management application. We provide tools to create, design, edit, and export curricula vitae (CVs). We also provide API integrations with Third-Party Artificial Intelligence services (e.g. Gemini) for automated text generation, data extraction, and review.'
            },
            {
                title: '3. User Accounts',
                content: 'You must provide accurate and complete registration information. You are responsible for safeguarding the password that you use to access the service and for any activities or actions under your password. We store up to 3 CVs in the cloud for free forever under the Basic tier. Additional CV limits depend on Premium Subscription tiers.'
            },
            {
                title: '4. Use of AI and Third-Party Integrations',
                content: 'Our application relies on third-party Artificial Intelligence (AI) for certain premium features (AI Coach, AI Tailor, Resume Review). You acknowledge that AI-generated content may be imperfect or inaccurate. You are solely responsible for reviewing, editing, and verifying the accuracy of any CV or cover letter generated before submitting it for professional opportunities.\nBy using our LinkedIn Sync feature, you authorize us to retrieve public information from your profile.'
            },
            {
                title: '5. Premium Subscriptions & Payments',
                content: 'Certain features require a paid subscription ("Plus" or "Premium"). Payments are processed securely via third-party processors. Subscriptions are billed in advance on a recurring basis. You may cancel your subscription at any time, but we do not issue refunds for unused portions of the current billing cycle.'
            },
            {
                title: '6. User Conduct and Content',
                content: 'You retain all rights to the initial data you input into your CV. You agree not to upload or use the application to process illegal, offensive, or infringing material. We reserve the right to terminate accounts that violate these terms.'
            },
            {
                title: '7. Limitation of Liability',
                content: 'CV Builder PWA and its developers shall not be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from (i) your access to or use of or inability to access or use the application; (ii) any conduct or content of any third party on the service; (iii) any errors in AI-generated output.'
            },
            {
                title: '8. Modifications to Terms',
                content: 'We reserve the right to modify or replace these Terms at any time. By continuing to access or use our Service after those revisions become effective, you agree to be bound by the revised terms.'
            }
        ]
    },
    es: {
        title: 'Términos de Servicio',
        lastUpdated: 'Última actualización: Febrero 2026',
        sections: [
            {
                title: '1. Aceptación de los Términos',
                content: 'Al acceder y utilizar CV Builder PWA ("la Aplicación"), usted acepta regirse por los términos de este acuerdo. Si no está de acuerdo, por favor no utilice el servicio.'
            },
            {
                title: '2. Descripción del Servicio',
                content: 'Nuestra aplicación le permite crear, diseñar y exportar currículums en la nube. Ofrecemos integraciones con Inteligencia Artificial (ej. Google Gemini) para generación de contenido, redacción de cartas de presentación y análisis automático.'
            },
            {
                title: '3. Cuentas de Usuario',
                content: 'Debe proporcionar información precisa durante el registro. Usted es responsable de salvaguardar su cuenta. Permitimos almacenar hasta 3 CVs en la nube de forma gratuita de por vida. Límites superiores aplican a planes Premium.'
            },
            {
                title: '4. Uso de IA e Integraciones',
                content: 'Las funciones de IA (IA Coach, Importación IA, etc.) utilizan modelos de terceros. Usted reconoce que el contenido generado por IA puede ser inexacto o incompleto. Es su responsabilidad revisar y verificar cualquier currículum o carta antes de presentarlos a una oferta de trabajo. Al utilizar la vinculación con LinkedIn, usted nos autoriza a extraer datos de su perfil.'
            },
            {
                title: '5. Suscripciones Premium y Pagos',
                content: 'Algunas funciones requieren un plan pago ("Plus" o "Premium"). Los pagos se procesan de forma segura a través de pasarelas de pago. Puede cancelar en cualquier momento, pero no ofrecemos reembolsos por períodos ya facturados.'
            },
            {
                title: '6. Contenido del Usuario',
                content: 'Usted retiene los derechos sobre la información que ingresa. Está prohibido usar la app para fines ilegales o para crear contenido ofensivo. Nos reservamos el derecho de suspender cuentas que incumplan estas normas.'
            },
            {
                title: '7. Limitación de Responsabilidad',
                content: 'CV Builder PWA no será responsable de ningún daño indirecto, pérdida de empleo, pérdida de datos o ganancias que resulten del uso de nuestra plataforma o de la dependencia en los textos generados por nuestra IA.'
            },
            {
                title: '8. Cambios en los Términos',
                content: 'Podemos modificar estos Términos en cualquier momento. Su uso continuado implica la aceptación de los nuevos términos.'
            }
        ]
    },
    it: {
        title: 'Termini di Servizio',
        lastUpdated: 'Ultimo aggiornamento: Febbraio 2026',
        sections: [
            {
                title: '1. Accettazione dei Termini',
                content: 'Accedendo e utilizzando CV Builder PWA, accetti di essere vincolato dai presenti Termini. Se non sei d\'accordo, ti preghiamo di non utilizzare il servizio.'
            },
            {
                title: '2. Descrizione del Servizio',
                content: 'Offriamo strumenti in cloud per creare, progettare e gestire Curriculum Vitae. Integriamo funzionalità basate sull\'Intelligenza Artificiale (es. Gemini) per aiutarti a scrivere, importare e analizzare il tuo CV.'
            },
            {
                title: '3. Account Utente',
                content: 'Sei responsabile della sicurezza del tuo account. Il piano Base permette il salvataggio di 3 CV gratuiti nel cloud per sempre. Ulteriori CV richiederanno un abbonamento Premium.'
            },
            {
                title: '4. Intelligenza Artificiale e Servizi Terzi',
                content: 'L\'IA può generare contenuti imprecisi. Sei l\'unico responsabile della revisione del tuo CV prima dell\'invio a un potenziale datore di lavoro. Utilizzando la sincronizzazione LinkedIn, ci autorizzi ad accedere al tuo profilo pubblico.'
            },
            {
                title: '5. Pagamenti e Abbonamenti',
                content: 'Le funzionalità esclusive richiedono un abbonamento. I rinnovi sono automatici. Puoi cancellare l\'abbonamento in qualsiasi momento, ma non forniamo rimborsi parziali.'
            },
            {
                title: '6. Limitazione di Responsabilità',
                content: 'Non siamo responsabili per eventuali opportunità di lavoro perse, danni indiretti o perdite di dati derivanti dall\'uso della nostra app o dalle automazioni dell\'IA.'
            }
        ]
    },
    fr: {
        title: 'Conditions d\'Utilisation',
        lastUpdated: 'Dernière mise à jour : Février 2026',
        sections: [
            {
                title: '1. Acceptation',
                content: 'En utilisant CV Builder PWA, vous acceptez d\'être lié par ces conditions. Si vous n\'êtes pas d\'accord, vous ne devez pas utiliser l\'application.'
            },
            {
                title: '2. Description du Service',
                content: 'Nous fournissons un outil cloud de création de CV avec des intégrations d\'Intelligence Artificielle pour la rédaction, l\'analyse et l\'optimisation de profil.'
            },
            {
                title: '3. Comptes Utilisateurs',
                content: 'Vous êtes responsable de votre compte. Le forfait gratuit permet de conserver 3 CV à vie. Pour plus de volume, il faudra un plan payant.'
            },
            {
                title: '4. Intelligence Artificielle',
                content: 'Vous reconnaissez que l\'IA peut faire des erreurs. Vous devez toujours relire et valider votre CV ou lettre de motivation avant de postuler. La connexion LinkedIn est soumise à votre autorisation explicite.'
            },
            {
                title: '5. Abonnements',
                content: 'Les plans Premium sont facturés à l\'avance. Annulable à tout moment, sans remboursement pour la période en cours.'
            },
            {
                title: '6. Responsabilité',
                content: 'CV Builder PWA décline toute responsabilité en cas de perte de données ou de manque à gagner lié à l\'utilisation de nos services (incluant les recommandations IA).'
            }
        ]
    },
    pt: {
        title: 'Termos de Serviço',
        lastUpdated: 'Última atualização: Fevereiro 2026',
        sections: [
            {
                title: '1. Aceitação',
                content: 'Ao utilizar o CV Builder PWA o utilizador concorda em cumprir estes termos.'
            },
            {
                title: '2. O Serviço',
                content: 'Uma plataforma cloud para desenhar, importar e analisar currículos com a ajuda de Inteligência Artificial.'
            },
            {
                title: '3. Regras de Conta',
                content: 'É responsável por proteger as suas credenciais de acesso. Pode armazenar até 3 CVs grátis.'
            },
            {
                title: '4. Limitações da Inteligência Artificial',
                content: 'O conteúdo gerado pela IA pode conter imprecisões. Reveja sempre o seu CV e cartas de apresentação. Sincronizar dados do LinkedIn requer a sua autorização.'
            },
            {
                title: '5. Planos e Pagamentos',
                content: 'Subscrições Premium são faturadas no início de cada período. Pode cancelar a qualquer momento sem direito a reembolso parcial.'
            },
            {
                title: '6. Limitação de Responsabilidade',
                content: 'Não nos responsabilizamos por perdas de oportunidades, falhas de IA ou perdas indiretas no uso da aplicação.'
            }
        ]
    }
};

const TermsOfService = () => {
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
                            <FileText size={32} />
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

export default TermsOfService;
