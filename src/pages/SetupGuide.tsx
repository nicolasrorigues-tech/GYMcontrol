import { useState } from "react";
import { Dumbbell, Database, Shield, Key, ExternalLink, Copy, Check, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const SQL_SCRIPT = `-- Create workouts table
CREATE TABLE public.workouts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  exercise TEXT NOT NULL,
  muscle_group TEXT NOT NULL,
  sets INTEGER NOT NULL,
  reps INTEGER NOT NULL,
  weight NUMERIC NOT NULL DEFAULT 0,
  day_of_week TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own workouts"
  ON public.workouts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own workouts"
  ON public.workouts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own workouts"
  ON public.workouts FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own workouts"
  ON public.workouts FOR DELETE
  USING (auth.uid() = user_id);`;

export default function SetupGuide() {
  const [copied, setCopied] = useState(false);
  const [openStep, setOpenStep] = useState<number | null>(1);

  const copySQL = () => {
    navigator.clipboard.writeText(SQL_SCRIPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const steps = [
    {
      id: 1,
      icon: <Database className="w-5 h-5" />,
      title: "Criar projeto no Supabase",
      color: "bg-violet-100 text-violet-700",
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            Acesse <a href="https://supabase.com" target="_blank" rel="noreferrer" className="text-violet-600 underline inline-flex items-center gap-1">supabase.com <ExternalLink className="w-3 h-3" /></a> e crie um novo projeto.
          </p>
          <p className="text-sm text-gray-600">
            Após criar o projeto, vá em <strong>Settings → API</strong> e copie a <strong>Project URL</strong> e a <strong>anon public key</strong>.
          </p>
        </div>
      ),
    },
    {
      id: 2,
      icon: <Shield className="w-5 h-5" />,
      title: "Executar SQL para criar a tabela",
      color: "bg-indigo-100 text-indigo-700",
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            No painel do Supabase, acesse <strong>SQL Editor</strong> e execute o script abaixo:
          </p>
          <div className="relative">
            <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-xs overflow-auto max-h-64 leading-relaxed">
              {SQL_SCRIPT}
            </pre>
            <Button
              size="sm"
              onClick={copySQL}
              className="absolute top-2 right-2 h-7 text-xs gap-1 bg-white/10 hover:bg-white/20 text-white border-0"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? "Copiado!" : "Copiar"}
            </Button>
          </div>
        </div>
      ),
    },
    {
      id: 3,
      icon: <Key className="w-5 h-5" />,
      title: "Configurar variáveis de ambiente",
      color: "bg-sky-100 text-sky-700",
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            Crie um arquivo <code className="bg-gray-100 px-1 rounded">.env</code> na raiz do projeto com:
          </p>
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm">
            {`VITE_SUPABASE_URL=https://seu-projeto.supabase.co\nVITE_SUPABASE_ANON_KEY=sua-chave-anonima`}
          </pre>
          <p className="text-sm text-gray-600">
            Para deploy na <strong>Vercel</strong>, adicione estas variáveis nas configurações do projeto em <strong>Settings → Environment Variables</strong>.
          </p>
        </div>
      ),
    },
    {
      id: 4,
      icon: <ExternalLink className="w-5 h-5" />,
      title: "Configurar URLs de autenticação",
      color: "bg-emerald-100 text-emerald-700",
      content: (
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            No Supabase Dashboard → <strong>Authentication → URL Configuration</strong>:
          </p>
          <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
            <li><strong>Site URL</strong>: URL do seu app na Vercel</li>
            <li><strong>Redirect URLs</strong>: Adicione <code className="bg-gray-100 px-1 rounded">https://seu-app.vercel.app/**</code></li>
          </ul>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg mb-4">
            <Dumbbell className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">GYMcontrol</h1>
          <p className="text-gray-500 mt-1">Configuração do Supabase necessária</p>
        </div>

        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm mb-6">
          <CardHeader>
            <CardTitle className="text-lg">⚠️ Supabase não configurado</CardTitle>
            <CardDescription>
              Para usar o GYMcontrol, você precisa configurar as credenciais do Supabase.
              Siga os passos abaixo:
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {steps.map((step) => (
              <div
                key={step.id}
                className="border border-gray-100 rounded-lg overflow-hidden"
              >
                <button
                  onClick={() => setOpenStep(openStep === step.id ? null : step.id)}
                  className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors text-left"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${step.color}`}>
                    {step.icon}
                  </div>
                  <div className="flex-1">
                    <span className="font-medium text-gray-900 text-sm">
                      Passo {step.id}: {step.title}
                    </span>
                  </div>
                  {openStep === step.id ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                {openStep === step.id && (
                  <div className="px-4 pb-4 border-t border-gray-100 pt-3 bg-gray-50/50">
                    {step.content}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-400">
          Após configurar, reinicie o servidor de desenvolvimento.
        </p>
      </div>
    </div>
  );
}
