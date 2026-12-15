import { useId, useRef, useState } from 'react';
import { Link, useHref, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  FileText,
  Link2,
  ListFilter,
  PanelRight,
  Search,
  Type,
  X,
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { appConfig } from '@/lib/config';
import { categories, componentCatalog } from '../components/component-catalog';
import './search.css';

interface Destination {
  label: string;
  path: string;
  description: string;
}
interface Result extends Destination {
  group: string;
  children?: string[];
  code?: string;
}
interface Props {
  pages: Destination[];
  base: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
const sections = categories.slice(1);
function indexPages(pages: Destination[], base: string): Result[] {
  const library = base + '/components';
  return [
    ...pages.map((page) => ({
      ...page,
      group: 'Workspace',
      children:
        page.path === library
          ? sections
          : page.path === base
            ? pages.slice(1).map((p) => p.label)
            : undefined,
    })),
    ...sections.map((label) => {
      const children = componentCatalog
        .filter((item) => item.category === label)
        .map((item) => item.name);
      return {
        label,
        path: library + '?category=' + encodeURIComponent(label),
        group: 'Library',
        description: children.length + ' components',
        children,
      };
    }),
    ...componentCatalog.map((item) => ({
      label: item.name,
      group: item.category,
      description: item.description,
      code: item.code,
      path: library + '?' + new URLSearchParams({ category: item.category, component: item.slug }),
    })),
  ];
}

export default function PageSearch({ pages, base, open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="page-finder"
        showCloseButton={false}
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = Array.from(
            document.querySelectorAll<HTMLElement>('.desktop-trigger,.mobile-trigger,.page-search'),
          ).find((el) => el.getClientRects().length && !el.closest('[inert]'));
          target?.focus({ preventScroll: true });
        }}
      >
        <DialogTitle className="sr-only">Search pages</DialogTitle>
        <Results items={indexPages(pages, base)} close={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function Results({ items, close }: { items: Result[]; close: () => void }) {
  const [query, setQuery] = useState('');
  const [titleOnly, setTitleOnly] = useState(false);
  const [scope, setScope] = useState('Everywhere');
  const [preview, setPreview] = useState(true);
  const [showFilters, setShowFilters] = useState(true);
  const [selected, setSelected] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const navigate = useNavigate();
  const term = query.trim().toLowerCase();
  const matches = items.filter(
    (item) =>
      (scope === 'Everywhere' || scope === item.group) &&
      (titleOnly ? item.label : [item.label, item.group, item.description].join(' '))
        .toLowerCase()
        .includes(term),
  );
  if (term) {
    const rank = (item: Result) => {
      const title = item.label.toLowerCase();
      return title === term ? 0 : title.startsWith(term) ? 1 : title.includes(term) ? 2 : 3;
    };
    matches.sort((a, b) => rank(a) - rank(b));
  }
  const active = matches[selected] ?? matches[0];
  const href = useHref(active?.path ?? '/');
  function reset() {
    setSelected(0);
    if (list.current) list.current.scrollTop = 0;
    input.current?.focus();
  }
  function open(item: Result) {
    close();
    navigate(item.path);
  }
  return (
    <>
      <div className="finder-input">
        <Search size={20} aria-hidden="true" />
        <input
          ref={input}
          aria-label="Search pages"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={id}
          aria-activedescendant={active ? id + '-' + selected : undefined}
          placeholder={'Search pages in ' + appConfig.name + '…'}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            reset();
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || !active) return;
            if (e.key === 'Enter') {
              e.preventDefault();
              if (e.metaKey || e.ctrlKey) window.open(href, '_blank', 'noopener,noreferrer');
              else open(active);
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              const next =
                (selected + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
              setSelected(next);
              document.getElementById(id + '-' + next)?.scrollIntoView?.({ block: 'nearest' });
            }
          }}
        />
        <button
          className="finder-preview-toggle"
          aria-label="Show page preview"
          title="Show page preview"
          aria-pressed={preview}
          onClick={() => setPreview(!preview)}
        >
          <PanelRight size={18} />
        </button>
        <button
          aria-label="Show filters"
          title="Show filters"
          aria-pressed={showFilters}
          onClick={() => setShowFilters(!showFilters)}
        >
          <ListFilter size={18} />
        </button>
        <DialogClose aria-label="Close search" className="finder-close">
          <X size={18} />
        </DialogClose>
      </div>
      {showFilters && (
        <div className="finder-filters">
          <button
            aria-pressed={titleOnly}
            onClick={() => {
              setTitleOnly(!titleOnly);
              reset();
            }}
          >
            <Type size={15} />
            Title only
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button aria-label="Search location">
                <FileText size={15} />
                In {scope === 'Everywhere' ? 'all pages' : scope}
                <ChevronDown size={13} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              onCloseAutoFocus={(e) => {
                e.preventDefault();
                input.current?.focus();
              }}
            >
              <DropdownMenuRadioGroup
                value={scope}
                onValueChange={(value) => {
                  setScope(value);
                  reset();
                }}
              >
                {['Everywhere', 'Workspace', 'Library', ...sections].map((s) => (
                  <DropdownMenuRadioItem key={s} value={s}>
                    {s}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          {(scope !== 'Everywhere' || titleOnly) && (
            <button
              onClick={() => {
                setTitleOnly(false);
                setScope('Everywhere');
                reset();
              }}
            >
              <X size={14} />
              Clear filters
            </button>
          )}
        </div>
      )}
      <div className="finder-body">
        <div className="finder-results">
          <p role="status">
            {term || scope !== 'Everywhere'
              ? matches.length + ' ' + (matches.length === 1 ? 'result' : 'results')
              : 'Pages and components'}
          </p>
          <div ref={list} id={id} role="listbox" aria-label="Search results">
            {matches.map((item, i) => (
              <div
                role="option"
                aria-selected={item === active}
                key={item.path}
                id={id + '-' + i}
                onMouseMove={() => setSelected(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => open(item)}
              >
                <FileText size={17} />
                <span>{item.label}</span>
                <small>— {item.group}</small>
              </div>
            ))}
          </div>
          {!active && (
            <div className="finder-empty">
              <Search size={22} />
              <strong>No matching pages</strong>
              <button
                onClick={() => {
                  setScope('Everywhere');
                  setQuery('');
                  setTitleOnly(false);
                  reset();
                }}
              >
                Reset search
              </button>
            </div>
          )}
        </div>
        {active && preview && <Preview key={active.path} item={active} />}
      </div>
      <div className="finder-footer">
        {active && (
          <Link to={active.path} target="_blank" rel="noopener noreferrer">
            <kbd>⌘ ↵</kbd> Open in new tab
          </Link>
        )}
        <span>↑ ↓ Navigate · ↵ Open · Esc Close</span>
      </div>
    </>
  );
}

function Preview({ item }: { item: Result }) {
  const href = useHref(item.path);
  const [copied, setCopied] = useState('');
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(href, window.location.href).href);
      setCopied('Copied');
    } catch {
      setCopied('Copy unavailable');
    }
  }
  return (
    <aside className="finder-preview" aria-label="Page preview">
      <div className="finder-cover">
        <div>
          <button onClick={copyLink} aria-label="Copy page link" title="Copy page link">
            {copied === 'Copied' ? <Check size={16} /> : <Link2 size={16} />}
          </button>
          <Link
            to={item.path}
            aria-label="Open page in new tab"
            target="_blank"
            rel="noopener noreferrer"
          >
            <ArrowUpRight size={17} />
          </Link>
        </div>
        {copied && <small role="status">{copied}</small>}
      </div>
      <div className="finder-document">
        <small>
          {appConfig.name} / {item.group}
        </small>
        <h2>{item.label}</h2>
        <p>{item.description}</p>
        {item.children?.map((child) => (
          <div key={child}>
            <FileText size={15} />
            {child}
          </div>
        ))}
        {item.code && <pre>{item.code}</pre>}
      </div>
    </aside>
  );
}
