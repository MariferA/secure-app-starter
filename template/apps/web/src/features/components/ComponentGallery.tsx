import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Blocks, Check, Code2, Mountain, Search, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ModeToggle } from '@/components/ModeToggle';
import { appConfig } from '@/lib/config';
import { categories, componentCatalog, type Category } from './component-catalog';
import { GalleryCard } from './GalleryCard';
import './gallery.css';

export default function ComponentGallery({ standalone = false }: { standalone?: boolean }) {
  const { search: params } = useLocation();
  const requested = new URLSearchParams(params).get('category');
  const [category, setCategory] = useState<Category>(
    categories.find((c) => c === requested) ?? 'All components',
  );
  const slug = new URLSearchParams(params).get('component');
  const target = componentCatalog.find((item) => item.slug === slug);
  const [search, setSearch] = useState(target?.name ?? '');
  const query = search.trim().toLowerCase();
  const matchesSearch =
    target && search === target.name
      ? [target]
      : componentCatalog.filter((example) =>
          `${example.name} ${example.description} ${example.category}`
            .toLowerCase()
            .includes(query),
        );
  const visible = matchesSearch.filter(
    (example) => category === 'All components' || example.category === category,
  );
  function reset() {
    setSearch('');
    setCategory('All components');
  }
  const content = (
    <TooltipProvider delayDuration={250}>
      <section className="component-gallery" aria-labelledby="gallery-title">
        <div className="gallery-intro">
          <div>
            <p className="gallery-eyebrow">
              <span className="gallery-brand-mark">
                <Blocks size={16} aria-hidden="true" />
              </span>
              THE BUILDING BLOCKS
            </p>
            <h1 id="gallery-title">
              A little inspiration.
              <br />
              <span>A lot of possibilities.</span>
            </h1>
            <p className="gallery-description">
              Thoughtfully made components, ready for your next idea. Explore, try them out, and
              make something your own.
            </p>
            <div className="gallery-meta">
              <Badge variant="secondary">
                <Check className="size-3" aria-hidden="true" />
                {componentCatalog.length} components ready
              </Badge>
              <span>shadcn/ui</span>
              <span>React + TypeScript</span>
            </div>
          </div>
          <div className="gallery-get-started">
            <span className="gallery-code-icon">
              <Code2 size={22} aria-hidden="true" />
            </span>
            <h2>Yours to build with.</h2>
            <p>
              Each preview is a real component. Open its Code tab, copy the example, and start
              creating.
            </p>
            <code>
              import {'{ Button }'} from
              <br />
              {'  '}
              {"'@/components/ui/button'"}
            </code>
          </div>
        </div>
        <Tabs
          value={category}
          onValueChange={(value) => setCategory(value as Category)}
          className="gallery-browser"
        >
          <div className="gallery-controls">
            <TabsList
              variant="line"
              aria-label="Component categories"
              className="gallery-category-tabs"
            >
              {categories.map((item) => (
                <TabsTrigger key={item} value={item} className="gallery-category-tab">
                  {item}
                  <Badge variant="secondary">
                    {
                      matchesSearch.filter(
                        (example) => item === 'All components' || example.category === item,
                      ).length
                    }
                  </Badge>
                </TabsTrigger>
              ))}
            </TabsList>
            <div className="gallery-search">
              <Search size={16} aria-hidden="true" />
              <Input
                aria-label="Search components"
                placeholder="Find a component…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {search && (
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </Button>
              )}
            </div>
          </div>
          <div className={query ? 'gallery-results' : 'sr-only'}>
            <p role="status" aria-live="polite">
              {visible.length} {visible.length === 1 ? 'component' : 'components'}
              {query ? ` matching “${search.trim()}”` : ''}
            </p>
          </div>
          {categories.map((item) => (
            <TabsContent key={item} value={item} className="gallery-tab-content">
              {visible.length ? (
                <div className="gallery-grid">
                  {visible.map((example) => (
                    <GalleryCard key={example.slug} example={example} />
                  ))}
                </div>
              ) : (
                <div className="gallery-empty">
                  <Search size={28} aria-hidden="true" />
                  <h2>No components found</h2>
                  <p>Try another name or explore a different category.</p>
                  <Button variant="outline" onClick={reset}>
                    Show all components
                  </Button>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </section>
      <footer className="gallery-footnote">
        <span>A small collection. A starting point for something bigger.</span>
        <span>Built with shadcn/ui · Styled for your workspace</span>
      </footer>
    </TooltipProvider>
  );
  return standalone ? (
    <div className="component-preview">
      <header className="component-preview-header">
        <Link className="brand" to="/">
          <Mountain size={25} aria-hidden="true" />
          {appConfig.name}
        </Link>
        <div className="flex items-center gap-3">
          <ModeToggle />
          <Badge variant="outline" className="preview-label">
            Component preview
          </Badge>
          <Button variant="outline" asChild>
            <Link to="/dashboard">Open dashboard</Link>
          </Button>
        </div>
      </header>
      <main>{content}</main>
    </div>
  ) : (
    content
  );
}
