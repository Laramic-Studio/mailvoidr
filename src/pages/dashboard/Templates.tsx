import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileCode2, Plus, Store, Trash2 } from 'lucide-react';
import type { DataColumn } from '@/components/avara/DataTable';
import { IconAction } from '@/components/avara/IconAction';
import { PillButton } from '@/components/avara/PillButton';
import { SearchField } from '@/components/avara/SearchField';
import { StatusPill } from '@/components/avara/StatusPill';
import { TableCard } from '@/components/avara/TableCard';
import { FormSelect } from '@/components/form/FormSelect';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { EmptyState, EmptyStateButton } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { useTemplateMutations, useTemplates } from '@/hooks/useTemplates';
import { DEFAULT_TEMPLATE_VARIABLES } from '@/lib/templates/editor';
import { toastError, toastSuccess } from '@/lib/toast';
import type { EmailTemplate, TemplateCategory, TemplateVisibility } from '@/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'; // use shadcn/ui components as directed

function categoryLabel(category: TemplateCategory): string {
  return category === 'marketing' ? 'Marketing' : 'Transactional';
}

function formatUpdatedAt(value: string): string {
  const date = new Date(value);
  const diffMs = Date.now() - date.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString();
}

export default function Templates() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TemplateCategory>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<EmailTemplate | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<TemplateCategory>('transactional');
  const [visibility, setVisibility] = useState<TemplateVisibility>('private');

  const query = useTemplates(search.trim() || undefined);
  const { data } = query;
  const { create, remove } = useTemplateMutations();

  const templates = useMemo(
    () => (data?.data ?? []).filter((template) => categoryFilter === 'all' || template.category === categoryFilter),
    [data?.data, categoryFilter],
  );

  async function handleCreate() {
    if (!name.trim()) {
      toastError('Name is required.');
      return;
    }

    try {
      const result = await create.mutateAsync({
        name: name.trim(),
        category,
        visibility,
        variables: DEFAULT_TEMPLATE_VARIABLES,
      });
      setShowCreate(false);
      setName('');
      toastSuccess(result.message);
      navigate(`/dashboard/templates/${result.template.id}`);
    } catch (error) {
      toastError(error, 'Could not create template.');
    }
  }

  async function handleDeleteConfirm() {
    if (!templateToDelete) return;

    try {
      const result = await remove.mutateAsync(templateToDelete.id);
      setTemplateToDelete(null);
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, 'Could not delete template.');
    }
  }

  const columns: DataColumn<EmailTemplate>[] = [
    {
      key: 'template',
      header: 'Template',
      cell: (template) => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-muted/70 text-muted-foreground">
            <FileCode2 className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <Link
              to={`/dashboard/templates/${template.id}`}
              data-testid={`template-card-${template.id}`}
              onClick={(event) => event.stopPropagation()}
              className="block max-w-[50vw] truncate font-medium text-foreground outline-none hover:text-primary sm:max-w-[280px]"
            >
              {template.name}
            </Link>
            <span className="mt-1 block truncate text-[11.5px] text-muted-foreground">
              {template.description || (template.source_template_id ? 'Added from marketplace' : 'No description')}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Type',
      className: 'hidden sm:table-cell',
      cell: (template) => (
        <StatusPill
          status={template.category}
          label={categoryLabel(template.category)}
          tone={template.category === 'marketing' ? 'info' : 'success'}
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'hidden md:table-cell',
      cell: (template) => (
        <div className="flex flex-col items-start gap-1.5">
          <StatusPill status={template.is_active ? 'active' : 'inactive'} />
          {template.visibility === 'private' && <span className="text-[11px] text-muted-foreground">Private</span>}
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject',
      className: 'hidden lg:table-cell max-w-[260px]',
      cell: (template) => <span className="block truncate text-muted-foreground">{template.subject || '—'}</span>,
    },
    {
      key: 'sends',
      header: 'Sends',
      className: 'hidden sm:table-cell whitespace-nowrap text-right tabular-nums',
      cell: (template) => <span className="font-mono text-[12px]">{(template.sends_count ?? 0).toLocaleString()}</span>,
    },
    {
      key: 'updated',
      header: 'Updated',
      className: 'hidden md:table-cell whitespace-nowrap text-muted-foreground',
      cell: (template) => (
        <span className="font-mono text-[11.5px]">
          {formatUpdatedAt(template.updated_at)} · {template.version_count ?? 1} v
        </span>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">Actions</span>,
      className: 'w-px whitespace-nowrap text-right max-sm:pl-0',
      cell: (template) => (
        <div className="flex justify-end">
          <IconAction
            icon={Trash2}
            label={`Delete ${template.name}`}
            data-testid={`template-delete-${template.id}`}
            className="hover:text-destructive"
            onClick={() => setTemplateToDelete(template)}
          />
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Developer"
        title="Templates"
        description="Your workspace library — templates you created or added from the marketplace."
        actions={
          <>
            <Link
              to="/dashboard/templates/marketplace"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-border px-4 text-[13px] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <Store className="h-3.5 w-3.5" /> Marketplace
            </Link>
            <PillButton
              primary
              icon={Plus}
              data-testid="template-create"
              onClick={() => setShowCreate(true)}
            >
              New template
            </PillButton>
          </>
        }
      />

      <TableCard
        subject="templates"
        query={query}
        toolbar={
          <div className="grid gap-3 sm:grid-cols-[1fr_13rem]">
            <SearchField
              testId="template-search"
              value={search}
              onChange={setSearch}
              placeholder="Search templates"
            />
            <FormSelect
              data-testid="template-category-filter"
              value={categoryFilter}
              onValueChange={(value) => setCategoryFilter(value as 'all' | TemplateCategory)}
              options={[
                { value: 'all', label: 'All categories' },
                { value: 'transactional', label: 'Transactional' },
                { value: 'marketing', label: 'Marketing' },
              ]}
              ariaLabel="Template category"
            />
          </div>
        }
        rows={templates}
        columns={columns}
        rowTestId={(template) => `template-row-${template.id}`}
        empty={<EmptyState
          art="pages"
          testId="templates-empty"
          title="Create your first template"
          description="Create a reusable template for transactional or marketing sends."
          action={
            <EmptyStateButton icon={Plus} onClick={() => setShowCreate(true)} testId="template-empty-create">
              Create template
            </EmptyStateButton>
          }
        />}
        filtered={Boolean(search.trim()) || categoryFilter !== 'all'}
        onClearFilters={() => {
          setSearch('');
          setCategoryFilter('all');
        }}
        onRowClick={(template) => navigate(`/dashboard/templates/${template.id}`)}
      />

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>New template</DialogTitle>
            <DialogDescription>Name your template, then build it in the visual editor.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="label-mono">Name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-[13px]"
                placeholder="Password reset"
                autoFocus
              />
            </label>
            <label className="block space-y-1.5">
              <span className="label-mono">Category</span>
              <div>
                <Select
                  value={category}
                  onValueChange={(value) => setCategory(value as TemplateCategory)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="transactional">Transactional</SelectItem>
                    <SelectItem value="marketing">Marketing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </label>
            <label className="block space-y-1.5">
              <span className="label-mono">Visibility</span>
              <div>
                <Select
                  value={visibility}
                  onValueChange={(value) => setVisibility(value as TemplateVisibility)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Visibility" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public (marketplace)</SelectItem>
                    <SelectItem value="private">Private (library only)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </label>
          </div>
          <DialogFooter>
            <PillButton onClick={() => setShowCreate(false)}>Cancel</PillButton>
            <PillButton primary busy={create.isPending} disabled={create.isPending} onClick={handleCreate}>
              Create &amp; open editor
            </PillButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(templateToDelete)}
        onOpenChange={(open) => {
          if (!open) setTemplateToDelete(null);
        }}
        resourceName={templateToDelete?.name ?? ''}
        resourceLabel="template"
        title="Delete template"
        description={
          templateToDelete
            ? 'Sends already logged will keep their history. Type the template name below to confirm removal.'
            : undefined
        }
        onConfirm={handleDeleteConfirm}
        isPending={remove.isPending}
      />
    </DashboardLayout>
  );
}
