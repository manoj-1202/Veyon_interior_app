import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useProductCatalog } from '@/hooks/useProductCatalog';
import { toast } from 'sonner';
import { Loader2, Package, Pencil, Plus, Trash2 } from 'lucide-react';
import type { ProductCatalogItem } from '@/lib/product-catalog';

export default function Products() {
  const { user } = useAuth();
  const { products, loading, refresh } = useProductCatalog();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<ProductCatalogItem | null>(null);
  const [name, setName] = useState('');
  const [variants, setVariants] = useState('');

  const openAdd = () => { setEditing(null); setName(''); setVariants(''); setDialogOpen(true); };
  const openEdit = (product: ProductCatalogItem) => {
    setEditing(product); setName(product.name); setVariants(product.variants.join(', ')); setDialogOpen(true);
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user || !name.trim()) { toast.error('Enter a product name.'); return; }
    const cleanVariants = [...new Set(variants.split(',').map((value) => value.trim()).filter(Boolean))];
    setSaving(true);
    try {
      const result = editing
        ? await supabase.from('business_products').update({ name: name.trim(), variants: cleanVariants }).eq('id', editing.id)
        : await supabase.from('business_products').insert({ user_id: user.id, name: name.trim(), variants: cleanVariants });
      if (result.error) throw result.error;
      toast.success(editing ? 'Product updated.' : 'Product added.');
      setDialogOpen(false);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save product.');
    } finally { setSaving(false); }
  };
  const remove = async (product: ProductCatalogItem) => {
    if (!window.confirm(`Remove ${product.name} from the product list?`)) return;
    const { error } = await supabase.from('business_products').delete().eq('id', product.id);
    if (error) toast.error(error.message);
    else { toast.success('Product removed.'); await refresh(); }
  };

  return <AppLayout>
    <PageHeader title="Products" description="Manage the products and types available in invoices and quotations." action={<Button onClick={openAdd}><Plus className="mr-2 h-4 w-4" />Add products</Button>} />
    <div className="mb-6 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-muted-foreground">
      Select a product when creating an invoice or quotation. Products with types show a checklist so you can select one or more options.
    </div>
    {loading ? <div className="flex items-center gap-2 py-12 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading products…</div> : products.length ?
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{products.map((product) => <article key={product.id} className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><div className="rounded-lg bg-primary/10 p-2 text-primary"><Package className="h-5 w-5" /></div><h2 className="font-semibold">{product.name}</h2></div><div className="flex shrink-0 gap-1"><Button variant="ghost" size="icon" aria-label={`Edit ${product.name}`} onClick={() => openEdit(product)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" aria-label={`Remove ${product.name}`} onClick={() => void remove(product)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></div>
        <div className="mt-4 flex min-h-7 flex-wrap gap-2">{product.variants.length ? product.variants.map((variant) => <Badge key={variant} variant="secondary">{variant}</Badge>) : <span className="text-sm text-muted-foreground">No types configured</span>}</div>
      </article>)}</div> : <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">No products yet. Add your first product to make it available in invoices and quotations.</div>}
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}><DialogContent>
      <DialogHeader><DialogTitle>{editing ? 'Edit product' : 'Add product'}</DialogTitle><DialogDescription>Add a category and optional checklist options. Separate multiple types with commas.</DialogDescription></DialogHeader>
      <form onSubmit={(event) => void save(event)} className="space-y-4">
        <div className="space-y-2"><Label htmlFor="product-name">Product / work category</Label><Input id="product-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Aluminium Partition" autoFocus /></div>
        <div className="space-y-2"><Label htmlFor="product-variants">Types / variants</Label><Input id="product-variants" value={variants} onChange={(event) => setVariants(event.target.value)} placeholder="e.g. Normal, Heavy, Super Heavy" /><p className="text-xs text-muted-foreground">Leave blank if this product has no checklist options.</p></div>
        <DialogFooter><Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button type="submit" disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{editing ? 'Save changes' : 'Add product'}</Button></DialogFooter>
      </form>
    </DialogContent></Dialog>
  </AppLayout>;
}
