import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'trocar-depois-123';
  const teamPassword = process.env.SEED_TEAM_PASSWORD ?? 'trocar-depois-123';

  const admin = await prisma.user.upsert({
    where: { email: 'admin@nex.local' },
    update: {},
    create: {
      email: 'admin@nex.local',
      name: 'Admin NEX',
      role: 'ADMIN',
      passwordHash: await bcrypt.hash(adminPassword, 12),
    },
  });

  const team = await prisma.user.upsert({
    where: { email: 'equipe@nex.local' },
    update: {},
    create: {
      email: 'equipe@nex.local',
      name: 'Equipe NEX',
      role: 'TEAM',
      passwordHash: await bcrypt.hash(teamPassword, 12),
    },
  });

  // Catálogo de módulos — espelha as "Entregas" do documento comercial NEX
  const modules = [
    { key: 'posicionamento-marca', name: 'Posicionamento de Marca' },
    { key: 'instagram-inicial', name: 'Instagram (estrutura inicial)' },
    { key: 'site-institucional', name: 'Site Institucional' },
    { key: 'google-business', name: 'Google Business' },
    { key: 'seo-base', name: 'SEO Base' },
    { key: 'ciclos-posicionamento', name: 'Ciclos de Posicionamento' },
    { key: 'painel-nex', name: 'Painel NEX' },
    { key: 'estrategia-conteudo', name: 'Estratégia de Conteúdo' },
    { key: 'novos-ciclos', name: 'Novos Ciclos de Posicionamento' },
    { key: 'otimizacoes-continuas', name: 'Otimizações Contínuas' },
    { key: 'landing-pages', name: 'Landing Pages' },
    { key: 'relatorios', name: 'Relatórios' },
    { key: 'ia-empresa', name: 'IA da Empresa' },
    { key: 'melhorias-mensais', name: 'Melhorias Mensais' },
    { key: 'automacoes', name: 'Automações' },
    { key: 'ia-personalizada', name: 'IA Personalizada' },
    { key: 'sistemas-internos', name: 'Sistemas Internos' },
    { key: 'dashboards', name: 'Dashboards' },
    { key: 'integracoes', name: 'Integrações' },
    { key: 'consultoria-estrategica', name: 'Consultoria Estratégica' },
    { key: 'dev-sob-demanda', name: 'Desenvolvimento sob Demanda' },
  ];

  const moduleRecords: Record<string, { id: string }> = {};
  for (const mod of modules) {
    moduleRecords[mod.key] = await prisma.module.upsert({
      where: { key: mod.key },
      update: {},
      create: mod,
    });
  }

  const startKeys = [
    'posicionamento-marca', 'instagram-inicial', 'site-institucional',
    'google-business', 'seo-base', 'ciclos-posicionamento', 'painel-nex',
  ];
  const growthKeys = [
    ...startKeys,
    'estrategia-conteudo', 'novos-ciclos', 'otimizacoes-continuas',
    'landing-pages', 'relatorios', 'ia-empresa', 'melhorias-mensais',
  ];
  const scaleKeys = [
    ...growthKeys,
    'automacoes', 'ia-personalizada', 'sistemas-internos',
    'dashboards', 'integracoes', 'consultoria-estrategica', 'dev-sob-demanda',
  ];

  const packages = [
    { name: 'START', description: 'Presença digital profissional e organizada.', moduleKeys: startKeys },
    { name: 'GROWTH', description: 'Presença digital como geração constante de oportunidades.', moduleKeys: growthKeys },
    { name: 'SCALE', description: 'Digital como ativo estratégico, com processos escaláveis.', moduleKeys: scaleKeys },
  ];

  for (const pkg of packages) {
    const record = await prisma.package.upsert({
      where: { name: pkg.name },
      update: { description: pkg.description },
      create: { name: pkg.name, description: pkg.description },
    });

    for (const key of pkg.moduleKeys) {
      await prisma.packageModule.upsert({
        where: { packageId_moduleId: { packageId: record.id, moduleId: moduleRecords[key].id } },
        update: {},
        create: { packageId: record.id, moduleId: moduleRecords[key].id },
      });
    }
  }

  console.log('Seed concluído:', { admin: admin.email, team: team.email, packages: packages.map((p) => p.name) });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
