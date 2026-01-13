import { ExternalLink, BookOpen, Code, FileText, Github, MessageSquare } from 'lucide-react';

function Documentation() {
  const documentationSections = [
    {
      title: 'Fundamentos',
      icon: BookOpen,
      items: [
        {
          name: 'Introdução',
          description: 'Entenda o que é o Evolution GO',
          link: 'https://doc.evolution-api.com/v2/en/fundamentos/introduction',
        },
        {
          name: 'Instalação',
          description: 'Configure em 5 minutos',
          link: 'https://doc.evolution-api.com/v2/en/fundamentos/installation',
        },
        {
          name: 'Quickstart',
          description: 'Tutorial prático: primeira instância',
          link: 'https://doc.evolution-api.com/v2/en/fundamentos/quickstart',
        },
        {
          name: 'Configuração',
          description: 'Variáveis de ambiente e configurações',
          link: 'https://doc.evolution-api.com/v2/en/fundamentos/configuration',
        },
      ],
    },
    {
      title: 'API Reference',
      icon: Code,
      items: [
        {
          name: 'Visão Geral da API',
          description: 'Conheça os endpoints disponíveis',
          link: 'https://doc.evolution-api.com/v2/en/guias-api/api-overview',
        },
        {
          name: 'Instâncias',
          description: '16 endpoints - Criar, conectar, gerenciar',
          link: 'https://doc.evolution-api.com/v2/en/guias-api/api-instances',
        },
        {
          name: 'Mensagens',
          description: '16 endpoints - Enviar texto, mídia, enquetes',
          link: 'https://doc.evolution-api.com/v2/en/guias-api/api-messages',
        },
        {
          name: 'Usuários',
          description: '13 endpoints - Perfil, contatos, privacidade',
          link: 'https://doc.evolution-api.com/v2/en/guias-api/api-user',
        },
        {
          name: 'Grupos',
          description: '11 endpoints - Criar e administrar grupos',
          link: 'https://doc.evolution-api.com/v2/en/guias-api/api-groups',
        },
        {
          name: 'Chats',
          description: '7 endpoints - Pin, archive, mute, histórico',
          link: 'https://doc.evolution-api.com/v2/en/guias-api/api-chats',
        },
        {
          name: 'Webhooks',
          description: 'Configurar eventos em tempo real',
          link: 'https://doc.evolution-api.com/v2/en/guias-api/api-webhooks',
        },
      ],
    },
    {
      title: 'Recursos Avançados',
      icon: FileText,
      items: [
        {
          name: 'Sistema de Eventos',
          description: 'Webhooks, RabbitMQ, NATS, WebSocket',
          link: 'https://doc.evolution-api.com/v2/en/recursos-avancados/events-system',
        },
        {
          name: 'Armazenamento de Mídia',
          description: 'MinIO/S3, presigned URLs',
          link: 'https://doc.evolution-api.com/v2/en/recursos-avancados/media-storage',
        },
        {
          name: 'Conexão QR Code',
          description: 'Fluxo de autenticação detalhado',
          link: 'https://doc.evolution-api.com/v2/en/recursos-avancados/qrcode-connection',
        },
        {
          name: 'Multi-Device',
          description: 'Protocolo Multi-Device do WhatsApp',
          link: 'https://doc.evolution-api.com/v2/en/recursos-avancados/multi-device',
        },
      ],
    },
  ];

  const quickLinks = [
    {
      name: 'Repositório Oficial',
      description: 'Código-fonte no Git',
      icon: Github,
      link: 'https://git.evoai.app/Evolution/evolution-go',
    },
    {
      name: 'Biblioteca Whatsmeow',
      description: 'Biblioteca base do WhatsApp',
      icon: Code,
      link: 'https://github.com/tulir/whatsmeow',
    },
    {
      name: 'API Swagger',
      description: 'Documentação interativa da API',
      icon: MessageSquare,
      link: 'http://localhost:4000/swagger/index.html',
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Documentação</h1>
        <p className="text-muted-foreground mt-1">
          Acesse a documentação completa da Evolution GO API
        </p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {quickLinks.map((link) => (
          <a
            key={link.name}
            href={link.link}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-card border border-border rounded-lg p-6 hover:shadow-md transition-all hover:border-primary group"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <link.icon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                  {link.name}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {link.description}
                </p>
                <div className="flex items-center gap-1 mt-2 text-sm text-primary">
                  <span>Abrir</span>
                  <ExternalLink className="h-4 w-4" />
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>

      {/* Documentation Sections */}
      <div className="space-y-6">
        {documentationSections.map((section) => (
          <div key={section.title} className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <section.icon className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">
                {section.title}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {section.items.map((item) => (
                <a
                  key={item.name}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg border border-border hover:border-primary hover:bg-accent transition-all group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {item.description}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0 mt-1" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Info Box */}
      <div className="bg-primary/10 border border-primary/20 rounded-lg p-6">
        <h3 className="font-semibold text-foreground mb-2">
          💡 Dica
        </h3>
        <p className="text-sm text-muted-foreground">
          A documentação da Evolution GO está em constante atualização. 
          Para a versão mais recente, sempre consulte a{' '}
          <a
            href="https://doc.evolution-api.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            documentação oficial
          </a>
          .
        </p>
      </div>
    </div>
  );
}

export default Documentation;
