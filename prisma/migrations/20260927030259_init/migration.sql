CREATE TABLE "Orcamento" (
    "id" TEXT NOT NULL,
    "numero" SERIAL NOT NULL,
    "cliente" TEXT NOT NULL,
    "referencia" TEXT NOT NULL,
    "dataEmissao" DATE NOT NULL,
    "descontoPorcentagem" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "observacao" TEXT,
    "pagamento" TEXT,
    "subtotal" DECIMAL(12,2) NOT NULL,
    "total" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Orcamento_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ItemOrcamento" (
    "id" TEXT NOT NULL,
    "orcamentoId" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "descricao" TEXT NOT NULL,
    "quantidade" DECIMAL(10,2) NOT NULL,
    "preco" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "ItemOrcamento_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Orcamento_numero_key" ON "Orcamento"("numero");

CREATE INDEX "Orcamento_cliente_idx" ON "Orcamento"("cliente");

CREATE INDEX "Orcamento_updatedAt_idx" ON "Orcamento"("updatedAt");

CREATE INDEX "ItemOrcamento_orcamentoId_idx" ON "ItemOrcamento"("orcamentoId");

ALTER TABLE "ItemOrcamento" ADD CONSTRAINT "ItemOrcamento_orcamentoId_fkey" FOREIGN KEY ("orcamentoId") REFERENCES "Orcamento"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Orcamento" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ItemOrcamento" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
