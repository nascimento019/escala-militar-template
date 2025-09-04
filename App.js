import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Download, Calendar, Users, RefreshCw } from "lucide-react";

const Card = ({ children }) => (
  <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100">{children}</div>
);
const Button = ({ children, variant = "default", ...props }) => (
  <button
    {...props}
    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 border transition shadow-sm active:scale-[.99] ${
      variant === "primary"
        ? "bg-slate-900 text-white hover:bg-slate-800"
        : "bg-white text-slate-800 border-slate-200 hover:bg-slate-50"
    }`}
  >
    {children}
  </button>
);

const configMilitar = {
  dias: ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"],
  turnos: ["00:00-24:00"],
  requisitos: {
    Segunda: { "00:00-24:00": 1 },
    Terça: { "00:00-24:00": 1 },
    Quarta: { "00:00-24:00": 1 },
    Quinta: { "00:00-24:00": 1 },
    Sexta: { "00:00-24:00": 1 },
    Sábado: { "00:00-24:00": 1 },
    Domingo: { "00:00-24:00": 1 },
  },
  colaboradores: [
    { id: "ana", nome: "Ana" },
    { id: "bruno", nome: "Bruno" },
    { id: "carla", nome: "Carla" },
    { id: "diego", nome: "Diego" },
  ],
};

function gerarEscala(cfg) {
  const { dias, turnos, requisitos, colaboradores } = cfg;
  const escala = {};
  const carga = Object.fromEntries(colaboradores.map((c) => [c.nome, 0]));
  let idx = 0;
  for (const d of dias) {
    escala[d] = {};
    for (const t of turnos) {
      const needed = requisitos[d]?.[t] ?? 0;
      const alocados = [];
      for (let k = 0; k < needed; k++) {
        const pessoa = colaboradores[idx % colaboradores.length];
        alocados.push(pessoa.nome);
        carga[pessoa.nome]++;
        idx++;
      }
      escala[d][t] = alocados;
    }
  }
  return { escala, dias, turnos, carga };
}

function Tabela({ dias, turnos, escala }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border border-slate-200 rounded-xl overflow-hidden">
        <thead className="bg-slate-50">
          <tr>
            <th className="text-left px-3 py-2 border-b">Dia</th>
            {turnos.map((t) => (
              <th key={t} className="text-left px-3 py-2 border-b">{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dias.map((d) => (
            <tr key={d} className="border-b">
              <td className="px-3 py-2 font-medium">{d}</td>
              {turnos.map((t) => (
                <td key={d + t} className="px-3 py-2">
                  {(escala[d]?.[t] || []).map((n, i) => (
                    <span key={n + i} className="inline-flex items-center px-2 py-1 rounded-lg border text-sm">{n}</span>
                  ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Metrics({ carga }) {
  return (
    <Card>
      <div className="flex items-center gap-2 mb-3">
        <Users className="w-5 h-5" />
        <h3 className="font-semibold">Distribuição de Serviços</h3>
      </div>
      <ul className="space-y-1 text-sm">
        {Object.entries(carga).map(([nome, qtd]) => (
          <li key={nome} className="flex justify-between">
            <span>{nome}</span>
            <span className="font-medium">{qtd}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function App() {
  const [seed, setSeed] = useState(0);
  const resultado = useMemo(() => gerarEscala(configMilitar), [seed]);

  function baixarCSV() {
    const { escala, dias, turnos } = resultado;
    const header = ["Dia", ...turnos];
    const rows = dias.map((d) => [d, ...turnos.map((t) => escala[d][t].join(" | "))]);
    const all = [header, ...rows];
    const csv = all.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "escala_militar.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Escala Militar 24h</h1>
            <p className="text-slate-600 mt-1">Sistema de escala automática para serviços 24h com rodízio justo entre militares.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => setSeed((s) => s + 1)}><RefreshCw className="w-4 h-4" /> Gerar</Button>
            <Button variant="primary" onClick={baixarCSV}><Download className="w-4 h-4" /> Exportar CSV</Button>
          </div>
        </div>

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5" />
            <h3 className="font-semibold">Escala da Semana</h3>
          </div>
          <Tabela dias={resultado.dias} turnos={resultado.turnos} escala={resultado.escala} />
        </Card>

        <Metrics carga={resultado.carga} />

        <Card>
          <h3 className="font-semibold mb-2">Como funciona</h3>
          <p className="text-sm text-slate-700">
            Cada dia tem um único serviço de 24h (<code>00:00-24:00</code>), e o sistema distribui de forma equilibrada entre os militares.
          </p>
        </Card>
      </motion.div>
    </div>
  );
}
