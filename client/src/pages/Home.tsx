import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  Activity,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Download,
  FileText,
  Filter,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  MoreHorizontal,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Truck,
  UserRound,
  UserRoundPlus,
  UsersRound,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

type CustomerStatus = "complete" | "pending" | "inactive";
type Customer = {
  id: number;
  name: string;
  company: string | null;
  document: string | null;
  phone: string;
  email: string | null;
  city: string | null;
  vehicle: string | null;
  plate: string | null;
  notes: string | null;
  status: CustomerStatus;
  createdAt: Date | string;
  updatedAt: Date | string;
};
type CustomerForm = Omit<Customer, "id" | "createdAt" | "updatedAt" | "email"> & { email: string };
type StatusFilter = "all" | CustomerStatus;

const EMPTY_FORM: CustomerForm = {
  name: "",
  company: "",
  document: "",
  phone: "",
  email: "",
  city: "",
  vehicle: "",
  plate: "",
  notes: "",
  status: "pending",
};

const STATUS_COPY: Record<CustomerStatus, { label: string; className: string }> = {
  complete: { label: "Completo", className: "status-complete" },
  pending: { label: "Pendente", className: "status-pending" },
  inactive: { label: "Inativo", className: "status-inactive" },
};

function dateOf(value: Date | string) {
  return value instanceof Date ? value : new Date(value);
}

function formatDate(value: Date | string, options: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short" }) {
  return new Intl.DateTimeFormat("pt-BR", options).format(dateOf(value));
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("");
}

function monthSeries(customers: Customer[]) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => new Date(now.getFullYear(), now.getMonth() - 5 + index, 1));
  return months.map(month => ({
    label: new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(month).replace(".", ""),
    count: customers.filter(customer => {
      const created = dateOf(customer.createdAt);
      return created.getFullYear() === month.getFullYear() && created.getMonth() === month.getMonth();
    }).length,
    isCurrent: month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth(),
  }));
}

function csvCell(value: unknown) {
  let text = value == null ? "" : String(value);
  if (/^\s*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

function exportCsv(rows: Customer[]) {
  if (!rows.length) {
    toast.message("Não há clientes nesta visualização para exportar.");
    return;
  }
  const headers = ["Nome", "Empresa", "Documento", "Telefone", "E-mail", "Cidade", "Veículo", "Placa", "Status", "Cadastro em"];
  const statusLabel = (status: CustomerStatus) => STATUS_COPY[status].label;
  const lines = [headers, ...rows.map(customer => [
    customer.name, customer.company, customer.document, customer.phone, customer.email,
    customer.city, customer.vehicle, customer.plate, statusLabel(customer.status),
    formatDate(customer.createdAt, { day: "2-digit", month: "2-digit", year: "numeric" }),
  ])].map(row => row.map(csvCell).join(";"));
  const file = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `cooperdiesel-clientes-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  toast.success("Relatório exportado com sucesso.");
}

function BrandMark() {
  return (
    <div className="brand-lockup" aria-label="CooperDiesel Motors">
      <div className="brand-emblem">
        <svg viewBox="0 0 36 36" role="img" aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M13 9h10v5l-2 2v8l-3 4-3-4v-8l-2-2z" fill="currentColor" />
          <path d="M15.5 13h5M16 20h4" stroke="#17242d" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M18 2v3M18 31v3M2 18h3M31 18h3" stroke="#e7a53a" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
      <div className="brand-type">
        <span>Cooper<span className="brand-accent">Diesel</span></span>
        <small>MOTORS · DESDE SEMPRE EM MOVIMENTO</small>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: CustomerStatus }) {
  const copy = STATUS_COPY[status];
  return <span className={`status-badge ${copy.className}`}><span className="status-dot" />{copy.label}</span>;
}

function CustomerFormDialog({
  open,
  customer,
  onClose,
  onSave,
  saving,
}: {
  open: boolean;
  customer: Customer | null;
  onClose: () => void;
  onSave: (form: CustomerForm) => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<CustomerForm>(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    setForm(customer ? {
      name: customer.name,
      company: customer.company ?? "",
      document: customer.document ?? "",
      phone: customer.phone,
      email: customer.email ?? "",
      city: customer.city ?? "",
      vehicle: customer.vehicle ?? "",
      plate: customer.plate ?? "",
      notes: customer.notes ?? "",
      status: customer.status,
    } : EMPTY_FORM);
  }, [customer, open]);

  if (!open) return null;

  const updateField = <K extends keyof CustomerForm>(key: K, value: CustomerForm[K]) => {
    setForm(current => ({ ...current, [key]: value }));
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave({
      ...form,
      name: form.name.trim(),
      company: form.company?.trim() || null,
      document: form.document?.trim() || null,
      phone: form.phone.trim(),
      email: form.email?.trim() || "",
      city: form.city?.trim() || null,
      vehicle: form.vehicle?.trim() || null,
      plate: form.plate?.trim().toUpperCase() || null,
      notes: form.notes?.trim() || null,
    });
  };

  return (
    <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
      <section className="customer-modal" role="dialog" aria-modal="true" aria-labelledby="customer-modal-title">
        <div className="modal-heading">
          <div className="modal-icon"><UserRoundPlus size={19} /></div>
          <div>
            <span className="eyebrow">BASE DE CLIENTES</span>
            <h2 id="customer-modal-title">{customer ? "Editar cadastro" : "Novo cliente"}</h2>
            <p>Preencha os dados para manter seu atendimento organizado.</p>
          </div>
          <button className="icon-button modal-close" onClick={onClose} aria-label="Fechar formulário"><X size={18} /></button>
        </div>
        <form onSubmit={submit}>
          <div className="form-section-title"><span>Informações do cliente</span><span className="required-note">* Obrigatório</span></div>
          <div className="form-grid">
            <label className="field field-wide"><span>Nome completo <b>*</b></span><input autoFocus required minLength={2} maxLength={180} value={form.name} onChange={event => updateField("name", event.target.value)} placeholder="Ex.: Carlos Henrique da Silva" /></label>
            <label className="field"><span>Empresa <small>opcional</small></span><input maxLength={180} value={form.company ?? ""} onChange={event => updateField("company", event.target.value)} placeholder="Razão social ou nome fantasia" /></label>
            <label className="field"><span>CPF ou CNPJ <small>opcional</small></span><input maxLength={32} value={form.document ?? ""} onChange={event => updateField("document", event.target.value)} placeholder="000.000.000-00" /></label>
            <label className="field"><span>Telefone / WhatsApp <b>*</b></span><input required minLength={8} maxLength={32} type="tel" value={form.phone} onChange={event => updateField("phone", event.target.value)} placeholder="(00) 00000-0000" /></label>
            <label className="field"><span>E-mail <small>opcional</small></span><input type="email" maxLength={320} value={form.email ?? ""} onChange={event => updateField("email", event.target.value)} placeholder="cliente@email.com" /></label>
            <label className="field field-wide"><span>Cidade <small>opcional</small></span><input maxLength={120} value={form.city ?? ""} onChange={event => updateField("city", event.target.value)} placeholder="Cidade / UF" /></label>
          </div>
          <div className="form-section-title vehicle-section-title"><span>Veículo e acompanhamento</span></div>
          <div className="form-grid">
            <label className="field"><span>Veículo <small>opcional</small></span><input maxLength={160} value={form.vehicle ?? ""} onChange={event => updateField("vehicle", event.target.value)} placeholder="Ex.: Volvo FH 540" /></label>
            <label className="field"><span>Placa <small>opcional</small></span><input maxLength={16} value={form.plate ?? ""} onChange={event => updateField("plate", event.target.value.toUpperCase())} placeholder="ABC1D23" /></label>
            <label className="field"><span>Status do cadastro</span><select value={form.status} onChange={event => updateField("status", event.target.value as CustomerStatus)}><option value="pending">Pendente</option><option value="complete">Completo</option><option value="inactive">Inativo</option></select></label>
            <label className="field field-wide"><span>Observações <small>opcional</small></span><textarea rows={3} maxLength={4000} value={form.notes ?? ""} onChange={event => updateField("notes", event.target.value)} placeholder="Preferências, histórico de atendimento ou lembretes importantes..." /></label>
          </div>
          <div className="modal-footer"><span className="privacy-note"><ShieldCheck size={14} /> Dados visíveis apenas para a equipe autorizada.</span><div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancelar</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? <span className="button-spinner" /> : <Check size={16} />}{saving ? "Salvando..." : customer ? "Salvar alterações" : "Cadastrar cliente"}</button></div></div>
        </form>
      </section>
    </div>
  );
}

function LoginScreen({ loading, userName }: { loading: boolean; userName?: string | null }) {
  return (
    <main className="login-screen">
      <section className="login-card">
        <BrandMark />
        <div className="login-emblem"><Wrench size={28} /></div>
        <span className="eyebrow">ACESSO À EQUIPE</span>
        <h1>Sua base de clientes,<br />em dia.</h1>
        <p>Entre para acompanhar cadastros, contatos e veículos atendidos pela CooperDiesel Motors.</p>
        {loading && <div className="auth-loading"><span className="button-spinner" /> Verificando acesso seguro...</div>}
        {!loading && userName && <div className="login-error">Não foi possível carregar seu perfil. Entre novamente para continuar.</div>}
        {!loading && <button className="button button-primary login-button" onClick={() => startLogin()}>Entrar com minha conta <ChevronDown size={16} className="login-chevron" /></button>}
        <div className="login-protected"><ShieldCheck size={15} /> Acesso protegido para equipe autorizada</div>
      </section>
      <div className="login-visual" aria-hidden="true"><div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" /><div className="visual-center"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="none" stroke="currentColor" strokeWidth="1.6"/><path d="M13 9h10v5l-2 2v8l-3 4-3-4v-8l-2-2z" fill="currentColor"/></svg></div><span className="visual-label label-top">GESTÃO DE CLIENTES</span><span className="visual-label label-bottom">MECÂNICA DIESEL · COOPERDIESEL MOTORS</span></div>
    </main>
  );
}

export default function Home() {
  const auth = useAuth();
  const [activeNav, setActiveNav] = useState<"overview" | "customers">("overview");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const customersQuery = trpc.customers.list.useQuery(undefined, {
    enabled: auth.isAuthenticated,
    retry: 1,
    refetchOnWindowFocus: false,
  });
  const utils = trpc.useUtils();
  const createCustomer = trpc.customers.create.useMutation({
    onSuccess: async () => {
      await utils.customers.list.invalidate();
      toast.success("Cliente cadastrado com sucesso.");
      setFormOpen(false);
    },
    onError: error => toast.error(error.message || "Não foi possível salvar o cadastro."),
  });
  const updateCustomer = trpc.customers.update.useMutation({
    onSuccess: async () => {
      await utils.customers.list.invalidate();
      toast.success("Cadastro atualizado com sucesso.");
      setFormOpen(false);
      setEditingCustomer(null);
    },
    onError: error => toast.error(error.message || "Não foi possível atualizar o cadastro."),
  });

  const customers = customersQuery.data as Customer[] | undefined;
  const safeCustomers = customers ?? [];
  const filteredCustomers = useMemo(() => {
    const normalized = search.trim().toLocaleLowerCase("pt-BR");
    return safeCustomers.filter(customer => {
      const matchesStatus = statusFilter === "all" || customer.status === statusFilter;
      const searchable = [customer.name, customer.company, customer.phone, customer.email, customer.vehicle, customer.plate, customer.document, customer.city].filter(Boolean).join(" ").toLocaleLowerCase("pt-BR");
      return matchesStatus && (!normalized || searchable.includes(normalized));
    });
  }, [safeCustomers, search, statusFilter]);

  const total = safeCustomers.length;
  const completeCount = safeCustomers.filter(customer => customer.status === "complete").length;
  const pendingCount = safeCustomers.filter(customer => customer.status === "pending").length;
  const inactiveCount = safeCustomers.filter(customer => customer.status === "inactive").length;
  const now = new Date();
  const newThisMonth = safeCustomers.filter(customer => {
    const created = dateOf(customer.createdAt);
    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
  }).length;
  const completePercent = total ? Math.round((completeCount / total) * 100) : 0;
  const completeAngle = total ? (completeCount / total) * 360 : 0;
  const needsReviewAngle = total ? ((completeCount + pendingCount) / total) * 360 : 0;
  const greeting = now.getHours() < 12 ? "Bom dia" : now.getHours() < 18 ? "Boa tarde" : "Boa noite";
  const chartData = monthSeries(safeCustomers);
  const chartMax = Math.max(...chartData.map(item => item.count), 1);
  const recentCustomers = [...safeCustomers].sort((a, b) => dateOf(b.updatedAt).getTime() - dateOf(a.updatedAt).getTime()).slice(0, 5);
  const userInitials = initials(auth.user?.name ?? "CD") || "CD";
  const firstName = auth.user?.name?.trim().split(/\s+/)[0] || "equipe";
  const isSaving = createCustomer.isPending || updateCustomer.isPending;

  const openNewCustomer = () => {
    setEditingCustomer(null);
    setFormOpen(true);
  };
  const openEditCustomer = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormOpen(true);
  };
  const saveCustomer = (form: CustomerForm) => {
    if (editingCustomer) updateCustomer.mutate({ id: editingCustomer.id, customer: form });
    else createCustomer.mutate(form);
  };
  const currentTitle = activeNav === "overview" ? "Visão geral" : "Clientes";

  if (auth.loading) {
    return <div className="auth-skeleton"><span className="button-spinner" /> Validando acesso seguro...</div>;
  }
  if (!auth.isAuthenticated) {
    return <LoginScreen loading={false} userName={auth.error ? "" : null} />;
  }

  if (customersQuery.isError) {
    return (
      <div className="error-screen"><BrandMark /><div className="error-card"><div className="error-icon"><Activity size={22} /></div><h1>Não foi possível abrir seus cadastros.</h1><p>Verifique a conexão e tente carregar os dados novamente. Nenhum registro foi removido.</p><button className="button button-primary" onClick={() => customersQuery.refetch()}>Tentar novamente</button></div></div>
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand"><BrandMark /><button className="icon-button mobile-menu-close" onClick={() => setMobileMenuOpen(false)} aria-label="Fechar navegação"><X size={19} /></button></div>
        <div className="workspace-switch"><div className="workspace-avatar"><Wrench size={17} /></div><div className="workspace-copy"><span>Oficina principal</span><small>Conta CooperDiesel</small></div><ChevronDown size={14} /></div>
        <div className="nav-label">MENU PRINCIPAL</div>
        <nav className="primary-nav" aria-label="Navegação principal">
          <button className={`nav-item ${activeNav === "overview" ? "nav-active" : ""}`} onClick={() => { setActiveNav("overview"); setMobileMenuOpen(false); }}><LayoutDashboard size={18} /><span>Painel</span><span className="nav-indicator" /></button>
          <button className={`nav-item ${activeNav === "customers" ? "nav-active" : ""}`} onClick={() => { setActiveNav("customers"); setMobileMenuOpen(false); }}><UsersRound size={18} /><span>Clientes</span><span className="nav-count">{total}</span></button>
          <button className="nav-item" onClick={() => exportCsv(filteredCustomers)}><FileText size={18} /><span>Relatórios</span></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><div className="help-icon"><CircleHelpIcon /></div><div><strong>Precisa de ajuda?</strong><small>Fale com a equipe</small></div></div>
          <div className="sidebar-divider" />
          <div className="sidebar-profile"><div className="profile-avatar">{userInitials}</div><div className="profile-info"><strong>{auth.user?.name || "Equipe CooperDiesel"}</strong><small>Conta autorizada</small></div><button className="profile-logout" onClick={() => auth.logout().catch(() => toast.error("Não foi possível encerrar a sessão."))} aria-label="Sair da conta"><LogOut size={16} /></button></div>
        </div>
      </aside>
      {mobileMenuOpen && <button className="mobile-scrim" aria-label="Fechar navegação" onClick={() => setMobileMenuOpen(false)} />}

      <main className="main-panel">
        <header className="topbar">
          <button className="icon-button mobile-menu-trigger" onClick={() => setMobileMenuOpen(true)} aria-label="Abrir navegação"><span className="menu-glyph"><span /><span /><span /></span></button>
          <div className="topbar-context"><span className="context-dot" /> COOPERDIESEL MOTORS <span className="context-divider">/</span> <span>{currentTitle.toUpperCase()}</span></div>
          <div className="topbar-tools"><label className="global-search"><Search size={17} /><input aria-label="Buscar clientes" value={search} onChange={event => setSearch(event.target.value)} placeholder="Buscar cliente, veículo..." /></label><span className="topbar-separator" /><button className="notification-button" aria-label={`${pendingCount} cadastros pendentes`} title={`${pendingCount} cadastros pendentes`} onClick={() => { setActiveNav("customers"); setStatusFilter("pending"); }}><Bell size={18} />{pendingCount > 0 && <span className="notification-dot" />}</button><div className="topbar-avatar">{userInitials}</div></div>
        </header>

        <div className="content-wrap">
          <div className="page-heading">
            <div><div className="eyebrow page-eyebrow"><span className="eyebrow-line" /> {formatDate(now, { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</div><h1>{activeNav === "overview" ? <>{greeting}, {firstName}<span className="heading-period">.</span></> : "Seus clientes"}</h1><p>{activeNav === "overview" ? "Acompanhe a saúde dos cadastros e mantenha cada atendimento no radar." : "Consulte, filtre e atualize os cadastros da sua oficina."}</p></div>
            <div className="heading-actions"><button className="button button-secondary export-button" onClick={() => exportCsv(filteredCustomers)}><Download size={16} /><span>Exportar</span></button><button className="button button-primary" onClick={openNewCustomer}><Plus size={17} /><span>Novo cliente</span></button></div>
          </div>

          {activeNav === "overview" && (
            <>
              <section className="metrics-grid" aria-label="Indicadores de clientes">
                <MetricCard label="Total de clientes" value={total} detail="Cadastros na sua base" icon={<UsersRound size={18} />} tone="navy" tag="BASE" loading={customersQuery.isLoading} />
                <MetricCard label="Cadastros completos" value={completeCount} detail={`${total ? completePercent : 0}% da base organizada`} icon={<CheckCircle2 size={18} />} tone="green" tag="EM DIA" loading={customersQuery.isLoading} />
                <MetricCard label="Pendentes de revisão" value={pendingCount} detail={pendingCount ? "Precisam de atenção" : "Tudo em dia"} icon={<Clock3 size={18} />} tone="amber" tag={pendingCount ? "ATENÇÃO" : "OK"} loading={customersQuery.isLoading} />
                <MetricCard label="Novos neste mês" value={newThisMonth} detail="Entradas no período" icon={<UserRoundPlus size={18} />} tone="blue" tag="MÊS ATUAL" loading={customersQuery.isLoading} />
              </section>

              <section className="insights-grid">
                <div className="panel chart-panel">
                  <div className="panel-heading"><div><span className="eyebrow">ACOMPANHAMENTO</span><h2>Entrada de clientes</h2><p>Novos cadastros ao longo dos últimos seis meses.</p></div><div className="chart-period"><CalendarDays size={14} /><span>6 meses</span><ChevronDown size={13} /></div></div>
                  <div className="chart-summary"><strong>{newThisMonth}</strong><span>novos este mês</span><span className="chart-summary-dot" /><span className="chart-summary-year">{now.getFullYear()}</span></div>
                  <div className="bar-chart" aria-label="Cadastros nos últimos seis meses">
                    <div className="chart-y-axis"><span>{chartMax}</span><span>{Math.ceil(chartMax / 2)}</span><span>0</span></div>
                    <div className="chart-plot"><div className="chart-gridline grid-top" /><div className="chart-gridline grid-mid" /><div className="chart-gridline grid-bottom" />{chartData.map((item, index) => <div className="chart-column" key={`${item.label}-${index}`}><div className={`chart-bar ${item.isCurrent ? "chart-bar-current" : ""}`} style={{ height: `${item.count === 0 ? 4 : Math.max(12, (item.count / chartMax) * 100)}%` }} title={`${item.count} cadastro${item.count === 1 ? "" : "s"}`}><span>{item.count || ""}</span></div><span className={`chart-month ${item.isCurrent ? "month-current" : ""}`}>{item.label}</span></div>)}</div>
                  </div>
                  <div className="chart-footnote"><span><i /> Clientes cadastrados</span><span>Dados atualizados em tempo real</span></div>
                </div>

                <div className="panel health-panel">
                  <div className="panel-heading"><div><span className="eyebrow">QUALIDADE DA BASE</span><h2>Saúde cadastral</h2></div><button className="subtle-icon-button" aria-label="Ver clientes pendentes" onClick={() => { setActiveNav("customers"); setStatusFilter("pending"); }}><MoreHorizontal size={19} /></button></div>
                  <div className="health-chart-area"><div className="health-ring" style={{ "--complete-angle": `${completeAngle}deg`, "--review-angle": `${needsReviewAngle}deg` } as React.CSSProperties}><div className="health-ring-inner"><strong>{completePercent}<small>%</small></strong><span>completos</span></div></div><div className="health-legend"><div><span className="legend-dot legend-green" /><span>Completos</span><strong>{completeCount}</strong></div><div><span className="legend-dot legend-amber" /><span>Pendentes</span><strong>{pendingCount}</strong></div><div><span className="legend-dot legend-gray" /><span>Inativos</span><strong>{inactiveCount}</strong></div></div></div>
                  <div className="health-note"><div className="health-note-icon"><ShieldCheck size={15} /></div><p>{pendingCount ? <><strong>{pendingCount} cadastro{pendingCount !== 1 ? "s" : ""}</strong> aguardando revisão pela equipe.</> : "Sua base está organizada. Bom trabalho!"}</p><button aria-label="Abrir clientes pendentes" onClick={() => { setActiveNav("customers"); setStatusFilter("pending"); }}>›</button></div>
                </div>
              </section>

              <section className="lower-grid">
                <div className="panel customers-panel">
                  <div className="panel-heading customers-panel-heading"><div><span className="eyebrow">VISÃO DA BASE</span><h2>Clientes recentes <span className="heading-count">{total}</span></h2><p>Últimos cadastros adicionados ou atualizados.</p></div><button className="text-button" onClick={() => { setActiveNav("customers"); setStatusFilter("all"); }}>Ver todos <span>→</span></button></div>
            <div className="table-wrap"><CustomerTable rows={recentCustomers} loading={customersQuery.isLoading} onEdit={openEditCustomer} onCreate={openNewCustomer} showCreate emptyTitle="Sua base começa aqui" emptyDescription="Cadastre o primeiro cliente para organizar os próximos atendimentos." /></div>
                </div>
                <ActivityPanel customers={recentCustomers} pendingCount={pendingCount} onViewPending={() => { setActiveNav("customers"); setStatusFilter("pending"); }} />
              </section>
            </>
          )}

          {activeNav === "customers" && (
            <section className="panel all-customers-panel">
              <div className="customer-toolbar"><div><span className="eyebrow">CADASTROS DA OFICINA</span><h2>Lista de clientes <span className="heading-count">{filteredCustomers.length}</span></h2><p>Consulte contatos e referências de veículos em um só lugar.</p></div><div className="toolbar-filters"><div className="table-search"><Search size={15} /><input aria-label="Buscar nesta lista" placeholder="Buscar na lista..." value={search} onChange={event => setSearch(event.target.value)} />{search && <button onClick={() => setSearch("")} aria-label="Limpar busca"><X size={14} /></button>}</div><label className="filter-select"><Filter size={15} /><select value={statusFilter} onChange={event => setStatusFilter(event.target.value as StatusFilter)} aria-label="Filtrar por situação"><option value="all">Todos os status</option><option value="complete">Completos</option><option value="pending">Pendentes</option><option value="inactive">Inativos</option></select></label></div></div>
              <div className="table-wrap"><CustomerTable rows={filteredCustomers} loading={customersQuery.isLoading} onEdit={openEditCustomer} onCreate={openNewCustomer} showCreate={!search && statusFilter === "all"} emptyTitle={search || statusFilter !== "all" ? "Nenhum cadastro encontrado" : "Ainda não há clientes cadastrados"} emptyDescription={search || statusFilter !== "all" ? "Ajuste a busca ou o filtro para ver outros clientes." : "Adicione seu primeiro cliente para começar a acompanhar sua base."} /></div>
              <div className="table-footer"><span>Exibindo <strong>{filteredCustomers.length}</strong> de <strong>{total}</strong> cadastros</span><span className="table-footer-private"><ShieldCheck size={14} /> Somente equipe autorizada</span></div>
            </section>
          )}

          <footer className="page-footer"><span>© {now.getFullYear()} CooperDiesel Motors</span><span>Gestão simples. Oficina em movimento.</span><span className="footer-status"><i /> Sistema operacional</span></footer>
        </div>
      </main>
      <CustomerFormDialog open={formOpen} customer={editingCustomer} onClose={() => { setFormOpen(false); setEditingCustomer(null); }} onSave={saveCustomer} saving={isSaving} />
    </div>
  );
}

function MetricCard({ label, value, detail, icon, tone, tag, loading }: { label: string; value: number; detail: string; icon: ReactNode; tone: string; tag: string; loading: boolean }) {
  return (
    <article className={`metric-card metric-${tone}`}><div className="metric-top"><span className="metric-icon">{icon}</span><span className="metric-tag">{tag}</span></div><span className="metric-label">{label}</span>{loading ? <span className="metric-value metric-skeleton" /> : <strong className="metric-value">{value.toLocaleString("pt-BR")}</strong>}<span className="metric-detail">{detail}</span><span className="metric-accent" /></article>
  );
}

function CustomerTable({ rows, loading, onEdit, onCreate, showCreate, emptyTitle, emptyDescription }: { rows: Customer[]; loading: boolean; onEdit: (customer: Customer) => void; onCreate: () => void; showCreate: boolean; emptyTitle: string; emptyDescription: string }) {
  if (loading) return <div className="table-loading"><span className="button-spinner" /> Carregando cadastros da oficina...</div>;
  if (!rows.length) return <div className="empty-state"><div className="empty-icon"><UsersRound size={22} /></div><h3>{emptyTitle}</h3><p>{emptyDescription}</p>{showCreate && <button className="button button-primary" onClick={onCreate}><Plus size={16} /> Cadastrar cliente</button>}</div>;
  return (
    <table className="customer-table"><thead><tr><th>CLIENTE</th><th>CONTATO</th><th>VEÍCULO</th><th>STATUS</th><th>ATUALIZADO</th><th><span className="sr-only">Ações</span></th></tr></thead><tbody>{rows.map((customer, index) => <tr key={customer.id}><td><div className="customer-identity"><div className={`customer-avatar avatar-${index % 5}`}>{initials(customer.name)}</div><div><strong>{customer.name}</strong><span>{customer.company || customer.city || (customer.document ? customer.document : "Cliente CooperDiesel")}</span></div></div></td><td><div className="contact-cell"><span><Phone size={13} /> {customer.phone}</span>{customer.email && <span><Mail size={13} /> {customer.email}</span>}</div></td><td><div className="vehicle-cell"><span>{customer.vehicle || "—"}</span>{customer.plate && <small>{customer.plate}</small>}</div></td><td><StatusBadge status={customer.status} /></td><td><div className="date-cell">{formatDate(customer.updatedAt)}<small>{dateOf(customer.updatedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</small></div></td><td><button className="row-action" onClick={() => onEdit(customer)} aria-label={`Editar cadastro de ${customer.name}`}><MoreHorizontal size={18} /></button></td></tr>)}</tbody></table>
  );
}

function ActivityPanel({ customers, pendingCount, onViewPending }: { customers: Customer[]; pendingCount: number; onViewPending: () => void }) {
  return (
    <aside className="panel activity-panel"><div className="panel-heading"><div><span className="eyebrow">MOVIMENTAÇÕES</span><h2>Atividade recente</h2></div><span className="activity-live"><i /> RECENTE</span></div>
      {!customers.length ? <div className="activity-empty"><div className="activity-empty-mark"><Activity size={19} /></div><strong>Aguardando movimentações</strong><p>Novos cadastros e atualizações aparecerão aqui.</p></div> : <div className="activity-list">{customers.slice(0, 4).map((customer, index) => { const updated = Math.abs(dateOf(customer.updatedAt).getTime() - dateOf(customer.createdAt).getTime()) > 5000; return <div className="activity-item" key={customer.id}><div className={`activity-marker activity-marker-${index % 3}`}>{updated ? <Wrench size={14} /> : <UserRoundPlus size={14} />}</div><div className="activity-copy"><strong>{updated ? "Cadastro atualizado" : "Novo cliente cadastrado"}</strong><span>{customer.name}{customer.vehicle ? ` · ${customer.vehicle}` : ""}</span><small><Clock3 size={12} /> {formatDate(customer.updatedAt, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</small></div></div>; })}</div>}
      <button className="attention-card" onClick={onViewPending}><div className="attention-icon"><Clock3 size={16} /></div><div><strong>Revisar pendências</strong><span>{pendingCount ? `${pendingCount} cadastro${pendingCount !== 1 ? "s" : ""} para conferir` : "Nenhuma pendência no momento"}</span></div><span className="attention-arrow">→</span></button>
    </aside>
  );
}

function CircleHelpIcon() {
  return <span className="circle-help-mark">?</span>;
}
