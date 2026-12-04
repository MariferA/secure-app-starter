import { useState } from 'react';
import { Check, Clipboard, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ComponentExample } from './component-catalog';

export function GalleryCard({ example }: { example: ComponentExample }) {
  const [copyState, setCopyState] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle');
  const Preview = example.component;
  async function copyCode() {
    setCopyState('copying');
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        navigator.clipboard.writeText(example.code),
        new Promise<never>((_resolve, reject) => {
          timeout = setTimeout(() => reject(new Error('Clipboard unavailable')), 2000);
        }),
      ]);
      setCopyState('copied');
      toast.success(`${example.name} code copied`);
    } catch {
      setCopyState('error');
    } finally {
      clearTimeout(timeout);
    }
  }
  return (
    <Card className="gallery-card" aria-labelledby={`component-${example.slug}`}>
      <CardHeader className="gallery-card-header">
        <div className="flex items-start justify-between gap-3">
          <h2 id={`component-${example.slug}`} className="text-base font-semibold">
            {example.name}
          </h2>
          <Badge variant="outline" className="shrink-0 text-xs">
            {example.category}
          </Badge>
        </div>
        <CardDescription className="leading-relaxed">{example.description}</CardDescription>
      </CardHeader>
      <CardContent className="gallery-card-content">
        <Tabs defaultValue="preview" className="gap-0">
          <div className="gallery-card-toolbar">
            <TabsList className="h-8" aria-label={`${example.name} example view`}>
              <TabsTrigger value="preview" className="text-xs">
                Preview
              </TabsTrigger>
              <TabsTrigger value="code" className="text-xs">
                Code
              </TabsTrigger>
            </TabsList>
            <a
              href={`https://ui.shadcn.com/docs/components/${example.slug}`}
              target="_blank"
              rel="noreferrer"
              className="gallery-docs-link"
              aria-label={`${example.name} documentation`}
            >
              Docs
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>
          <TabsContent value="preview" className="gallery-example">
            <Preview />
          </TabsContent>
          <TabsContent value="code" className="gallery-code-panel">
            <div className="flex items-center justify-between gap-2 px-4 pt-3">
              <span className="text-xs text-muted-foreground">{example.slug}.tsx</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => void copyCode()}
                disabled={copyState === 'copying'}
                aria-busy={copyState === 'copying'}
                aria-label={`Copy ${example.name} code`}
              >
                {copyState === 'copying' ? (
                  <Spinner aria-hidden="true" />
                ) : copyState === 'copied' ? (
                  <Check aria-hidden="true" />
                ) : (
                  <Clipboard aria-hidden="true" />
                )}
                {copyState === 'copied' ? 'Copied' : copyState === 'copying' ? 'Copying…' : 'Copy'}
              </Button>
            </div>
            <pre tabIndex={0} aria-label={`${example.name} usage code`}>
              <code>{example.code}</code>
            </pre>
            {copyState === 'error' && (
              <p role="status" className="px-4 pb-3 text-xs text-muted-foreground">
                Clipboard unavailable. Select the code above to copy it.
              </p>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
