import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Send, Image, File, Video, X } from 'lucide-react';
import { toast } from 'sonner';
import useInstancesStore from '@/store/instancesStore';
import * as messagesApi from '@/services/api/messages';
import * as chatsApi from '@/services/api/chats';
import type { Instance } from '@/types/instance';
import type { Chat } from '@/services/api/chats';

const sendMessageSchema = z.object({
  instanceId: z.string().min(1, 'Selecione uma instância'),
  number: z.string().min(1, 'Número é obrigatório'),
  message: z.string().min(1, 'Mensagem é obrigatória'),
  mediaType: z.enum(['text', 'image', 'video', 'document']).optional(),
  media: z.string().optional(),
  caption: z.string().optional(),
});

type SendMessageFormData = z.infer<typeof sendMessageSchema>;

function Messages() {
  const { instances, fetchInstances } = useInstancesStore();
  const [selectedInstance, setSelectedInstance] = useState<Instance | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [isLoadingChats, setIsLoadingChats] = useState(false);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaFile, setMediaFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<SendMessageFormData>({
    resolver: zodResolver(sendMessageSchema),
    defaultValues: {
      mediaType: 'text',
    },
  });

  const mediaType = watch('mediaType');

  useEffect(() => {
    fetchInstances();
  }, [fetchInstances]);

  useEffect(() => {
    if (selectedInstance?.apikey) {
      loadChats();
    }
  }, [selectedInstance]);

  const loadChats = async () => {
    if (!selectedInstance?.apikey) return;

    try {
      setIsLoadingChats(true);
      const fetchedChats = await chatsApi.fetchChats(selectedInstance.apikey);
      setChats(fetchedChats);
    } catch (error) {
      console.error('Error loading chats:', error);
      toast.error('Erro ao carregar chats');
    } finally {
      setIsLoadingChats(false);
    }
  };

  const handleInstanceChange = (instanceId: string) => {
    const instance = instances.find((inst) => inst.id === instanceId);
    setSelectedInstance(instance || null);
    setValue('instanceId', instanceId);
    setChats([]);
  };

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setMediaFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setMediaPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeMedia = () => {
    setMediaFile(null);
    setMediaPreview(null);
    setValue('media', '');
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const onSubmit = async (data: SendMessageFormData) => {
    const instance = instances.find((inst) => inst.id === data.instanceId);
    
    if (!instance?.apikey) {
      toast.error('Token da instância não encontrado');
      return;
    }

    try {
      if (data.mediaType === 'text' || !data.mediaType) {
        // Send text message
        await messagesApi.sendTextMessage(instance.apikey, {
          number: data.number,
          text: data.message,
        });
        toast.success('Mensagem enviada com sucesso!');
      } else if (mediaFile && data.mediaType) {
        // Send media message
        const base64Media = await convertFileToBase64(mediaFile);
        
        await messagesApi.sendMediaMessage(instance.apikey, {
          number: data.number,
          mediatype: data.mediaType as 'image' | 'video' | 'audio' | 'document',
          media: base64Media,
          caption: data.caption || data.message,
          fileName: mediaFile.name,
        });
        toast.success('Mídia enviada com sucesso!');
      }

      reset();
      setMediaFile(null);
      setMediaPreview(null);
    } catch (error) {
      console.error('Send message error:', error);
      toast.error(
        error instanceof Error
          ? error.message
          : 'Erro ao enviar mensagem'
      );
    }
  };

  const handleChatSelect = (chat: Chat) => {
    setValue('number', chat.id.split('@')[0]);
  };

  const connectedInstances = instances.filter((inst) => inst.connected);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Enviar Mensagens</h1>
        <p className="text-muted-foreground mt-1">
          Envie mensagens de texto, imagens, vídeos e documentos
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Section */}
        <div className="lg:col-span-2">
          <div className="bg-card border border-border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Nova Mensagem
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Instance Selection */}
              <div>
                <label
                  htmlFor="instanceId"
                  className="mb-1 block text-sm font-medium text-foreground"
                >
                  Instância *
                </label>
                <select
                  id="instanceId"
                  {...register('instanceId')}
                  onChange={(e) => handleInstanceChange(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">Selecione uma instância</option>
                  {connectedInstances.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.instanceName} {inst.connected ? '✓' : ''}
                    </option>
                  ))}
                </select>
                {errors.instanceId && (
                  <p className="mt-1 text-sm text-destructive">
                    {errors.instanceId.message}
                  </p>
                )}
                {connectedInstances.length === 0 && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    Nenhuma instância conectada disponível
                  </p>
                )}
              </div>

              {/* Number Input */}
              <div>
                <label
                  htmlFor="number"
                  className="mb-1 block text-sm font-medium text-foreground"
                >
                  Número (com DDI) *
                </label>
                <input
                  id="number"
                  type="text"
                  placeholder="5511999999999"
                  {...register('number')}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                {errors.number && (
                  <p className="mt-1 text-sm text-destructive">
                    {errors.number.message}
                  </p>
                )}
              </div>

              {/* Media Type Selection */}
              <div>
                <label className="mb-1 block text-sm font-medium text-foreground">
                  Tipo de Mensagem
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setValue('mediaType', 'text');
                      removeMedia();
                    }}
                    className={`flex-1 rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                      mediaType === 'text' || !mediaType
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-input text-foreground hover:bg-accent'
                    }`}
                  >
                    <Send className="h-4 w-4 inline mr-2" />
                    Texto
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('mediaType', 'image')}
                    className={`flex-1 rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                      mediaType === 'image'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-input text-foreground hover:bg-accent'
                    }`}
                  >
                    <Image className="h-4 w-4 inline mr-2" />
                    Imagem
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('mediaType', 'video')}
                    className={`flex-1 rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                      mediaType === 'video'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-input text-foreground hover:bg-accent'
                    }`}
                  >
                    <Video className="h-4 w-4 inline mr-2" />
                    Vídeo
                  </button>
                  <button
                    type="button"
                    onClick={() => setValue('mediaType', 'document')}
                    className={`flex-1 rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                      mediaType === 'document'
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-input text-foreground hover:bg-accent'
                    }`}
                  >
                    <File className="h-4 w-4 inline mr-2" />
                    Documento
                  </button>
                </div>
              </div>

              {/* Media Upload */}
              {(mediaType === 'image' || mediaType === 'video' || mediaType === 'document') && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-foreground">
                    {mediaType === 'image' && 'Imagem'}
                    {mediaType === 'video' && 'Vídeo'}
                    {mediaType === 'document' && 'Documento'}
                  </label>
                  {!mediaPreview ? (
                    <div className="border-2 border-dashed border-input rounded-md p-6 text-center">
                      <input
                        type="file"
                        accept={
                          mediaType === 'image'
                            ? 'image/*'
                            : mediaType === 'video'
                            ? 'video/*'
                            : '*/*'
                        }
                        onChange={handleMediaChange}
                        className="hidden"
                        id="media-upload"
                      />
                      <label
                        htmlFor="media-upload"
                        className="cursor-pointer text-muted-foreground hover:text-foreground"
                      >
                        Clique para fazer upload ou arraste o arquivo aqui
                      </label>
                    </div>
                  ) : (
                    <div className="relative">
                      {mediaType === 'image' && (
                        <img
                          src={mediaPreview}
                          alt="Preview"
                          className="w-full h-64 object-cover rounded-md"
                        />
                      )}
                      <button
                        type="button"
                        onClick={removeMedia}
                        className="absolute top-2 right-2 p-2 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Message Text */}
              <div>
                <label
                  htmlFor="message"
                  className="mb-1 block text-sm font-medium text-foreground"
                >
                  {mediaType === 'text' || !mediaType ? 'Mensagem *' : 'Legenda'}
                </label>
                <textarea
                  id="message"
                  rows={6}
                  placeholder="Digite sua mensagem..."
                  {...register('message')}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                {errors.message && (
                  <p className="mt-1 text-sm text-destructive">
                    {errors.message.message}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || connectedInstances.length === 0}
                className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Enviando...' : 'Enviar Mensagem'}
              </button>
            </form>
          </div>
        </div>

        {/* Chats List */}
        <div className="lg:col-span-1">
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-foreground">Chats</h2>
              {selectedInstance && (
                <button
                  onClick={loadChats}
                  disabled={isLoadingChats}
                  className="text-sm text-primary hover:underline"
                >
                  Atualizar
                </button>
              )}
            </div>

            {!selectedInstance ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Selecione uma instância para ver os chats
              </p>
            ) : isLoadingChats ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Carregando chats...
              </p>
            ) : chats.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                Nenhum chat encontrado
              </p>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {chats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => handleChatSelect(chat)}
                    className="w-full text-left p-3 rounded-md hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">
                          {chat.name}
                        </p>
                        {chat.lastMessage && (
                          <p className="text-sm text-muted-foreground truncate">
                            {chat.lastMessage.message}
                          </p>
                        )}
                      </div>
                      {chat.unreadCount > 0 && (
                        <span className="ml-2 px-2 py-1 text-xs font-medium bg-primary text-primary-foreground rounded-full">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Messages;
