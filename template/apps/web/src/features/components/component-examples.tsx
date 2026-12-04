import { useId, useState } from 'react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import {
  Bell,
  Bold,
  Check,
  ChevronDown,
  Italic,
  Plus,
  Settings,
  ShieldCheck,
  Underline,
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function ButtonExample() {
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button onClick={() => setSaved(!saved)}>
        {saved ? <Check /> : <Plus />}
        {saved ? 'Added' : 'Add to project'}
      </Button>
      <Button variant="outline" onClick={() => setSaved(false)}>
        Reset
      </Button>
      <Button variant="secondary" disabled>
        Disabled
      </Button>
    </div>
  );
}

export function BadgeExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge>Published</Badge>
      <Badge variant="secondary">In review</Badge>
      <Badge variant="outline">Draft</Badge>
      <Badge variant="destructive">Needs attention</Badge>
    </div>
  );
}

export function InputExample() {
  const id = useId();
  return (
    <div className="w-full space-y-2">
      <Label htmlFor={id}>Project name</Label>
      <Input id={id} placeholder="My next big idea" />
      <p className="text-sm text-muted-foreground">Give your next project a name.</p>
    </div>
  );
}

export function TextareaExample() {
  const id = useId();
  return (
    <div className="w-full space-y-2">
      <Label htmlFor={id}>A little about your project</Label>
      <Textarea id={id} placeholder="What would you like to build?" rows={3} />
    </div>
  );
}

export function LabelExample() {
  const id = useId();
  return (
    <div className="w-full space-y-2">
      <Label htmlFor={id}>
        Your email <span className="text-muted-foreground">(optional)</span>
      </Label>
      <Input id={id} type="email" placeholder="you@example.com" />
    </div>
  );
}

export function CheckboxExample() {
  const id = useId();
  const [checked, setChecked] = useState(false);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(value) => setChecked(value === true)}
        />
        <Label htmlFor={id}>Include a project readme</Label>
      </div>
      <p className="text-sm text-muted-foreground">
        {checked ? 'A readme will be included.' : 'Select an option to try it.'}
      </p>
    </div>
  );
}

export function SwitchExample() {
  const id = useId();
  const [enabled, setEnabled] = useState(true);
  return (
    <div className="w-full rounded-lg border p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <Label htmlFor={id}>Email notifications</Label>
          <p className="text-sm text-muted-foreground">
            {enabled ? 'You’re in the loop.' : 'Taking a quiet moment.'}
          </p>
        </div>
        <Switch id={id} checked={enabled} onCheckedChange={setEnabled} />
      </div>
    </div>
  );
}

export function RadioGroupExample() {
  const id = useId();
  return (
    <RadioGroup defaultValue="comfortable" aria-label="Display density" className="w-full gap-3">
      {['Comfortable', 'Compact'].map((label) => (
        <div key={label} className="flex items-center gap-3 rounded-lg border p-3">
          <RadioGroupItem value={label.toLowerCase()} id={`${id}-${label}`} />
          <Label htmlFor={`${id}-${label}`}>{label}</Label>
        </div>
      ))}
    </RadioGroup>
  );
}

export function SelectExample() {
  return (
    <div className="w-full space-y-2">
      <Select defaultValue="personal">
        <SelectTrigger aria-label="Project workspace" className="w-full">
          <SelectValue placeholder="Choose a workspace" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="personal">Personal workspace</SelectItem>
          <SelectItem value="team">Team workspace</SelectItem>
          <SelectItem value="sandbox">Sandbox</SelectItem>
        </SelectContent>
      </Select>
      <p className="text-sm text-muted-foreground">A little room for everything.</p>
    </div>
  );
}

export function SliderExample() {
  const [value, setValue] = useState([60]);
  return (
    <div className="w-full space-y-5">
      <div className="flex justify-between text-sm">
        <span>Preview volume</span>
        <output>{value[0]}%</output>
      </div>
      <Slider
        aria-label="Preview volume"
        value={value}
        onValueChange={setValue}
        max={100}
        step={5}
      />
    </div>
  );
}

export function ToggleExample() {
  return (
    <Toggle aria-label="Toggle bold" variant="outline">
      <Bold />
      Bold
    </Toggle>
  );
}

export function ToggleGroupExample() {
  return (
    <ToggleGroup type="multiple" variant="outline" aria-label="Text formatting">
      <ToggleGroupItem value="bold" aria-label="Bold text">
        <Bold />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic text">
        <Italic />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline text">
        <Underline />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

export function CardExample() {
  return (
    <Card className="w-full gap-3 shadow-none">
      <CardHeader>
        <CardTitle className="text-base">A fresh start</CardTitle>
        <CardDescription>A place to bring your next idea to life.</CardDescription>
      </CardHeader>
      <CardContent>
        <Badge variant="secondary">Personal project</Badge>
      </CardContent>
    </Card>
  );
}

export function AvatarExample() {
  return (
    <div className="flex items-center gap-4">
      <div className="flex -space-x-2">
        {['AM', 'JL', 'SK'].map((initials) => (
          <Avatar key={initials} className="border-2 border-card">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        ))}
      </div>
      <div>
        <p className="text-sm font-medium">Better together</p>
        <p className="text-sm text-muted-foreground">Your next project team.</p>
      </div>
    </div>
  );
}

export function SeparatorExample() {
  return (
    <div className="w-full space-y-4">
      <div>
        <p className="text-sm font-medium">Made for your workspace</p>
        <p className="mt-1 text-sm text-muted-foreground">A little structure goes a long way.</p>
      </div>
      <Separator />
      <div className="flex h-5 items-center gap-4 text-sm">
        <span>Design</span>
        <Separator orientation="vertical" />
        <span>Build</span>
        <Separator orientation="vertical" />
        <span>Ship</span>
      </div>
    </div>
  );
}

export function ScrollAreaExample() {
  return (
    <ScrollArea
      className="h-36 w-full rounded-lg border p-4"
      aria-label="Project checklist"
      tabIndex={0}
    >
      <div className="space-y-3">
        {[
          'Gather ideas',
          'Sketch a direction',
          'Choose your components',
          'Build a small prototype',
          'Ask for feedback',
          'Make it accessible',
          'Test the experience',
          'Share your work',
        ].map((task, index) => (
          <div className="flex gap-3 text-sm" key={task}>
            <span className="text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
            {task}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

export function AccordionExample() {
  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="customize">
        <AccordionTrigger>Can I make these my own?</AccordionTrigger>
        <AccordionContent>
          Absolutely. Every component lives in your codebase, ready to customize.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="keyboard">
        <AccordionTrigger>Can I use my keyboard?</AccordionTrigger>
        <AccordionContent>
          Yes. Try Tab to move focus and Enter or Space to open an item.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export function CollapsibleExample() {
  return (
    <Collapsible className="w-full space-y-3">
      <CollapsibleTrigger asChild>
        <Button variant="outline" className="w-full justify-between">
          Project essentials
          <ChevronDown />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-2">
        <p className="rounded-lg border p-3 text-sm">A clear purpose</p>
        <p className="rounded-lg border p-3 text-sm">A little room to experiment</p>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function TabsExample() {
  return (
    <Tabs defaultValue="design" className="w-full">
      <TabsList className="w-full">
        <TabsTrigger value="design" className="flex-1">
          Design
        </TabsTrigger>
        <TabsTrigger value="build" className="flex-1">
          Build
        </TabsTrigger>
      </TabsList>
      <TabsContent value="design" className="rounded-lg border p-4 text-sm text-muted-foreground">
        Start with a sketch. Leave room for discovery.
      </TabsContent>
      <TabsContent value="build" className="rounded-lg border p-4 text-sm text-muted-foreground">
        Compose your components and bring it to life.
      </TabsContent>
    </Tabs>
  );
}

export function BreadcrumbExample() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>Workspace</BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>Projects</BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Untitled</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function PaginationExample() {
  const [page, setPage] = useState(1);
  function go(event: React.MouseEvent, next: number) {
    event.preventDefault();
    setPage(next);
  }
  return (
    <div className="space-y-4">
      <Pagination aria-label="Example pages">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              size="icon"
              className="[&_span]:hidden"
              aria-label="Previous example page"
              aria-disabled={page === 1}
              onClick={(event) => go(event, Math.max(1, page - 1))}
            />
          </PaginationItem>
          {[1, 2, 3].map((number) => (
            <PaginationItem key={number}>
              <PaginationLink
                href="#"
                isActive={number === page}
                aria-label={`Example page ${number}`}
                onClick={(event) => go(event, number)}
              >
                {number}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              href="#"
              size="icon"
              className="[&_span]:hidden"
              aria-label="Next example page"
              aria-disabled={page === 3}
              onClick={(event) => go(event, Math.min(3, page + 1))}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <p className="text-center text-sm text-muted-foreground" aria-live="polite">
        Page {page} of 3
      </p>
    </div>
  );
}

export function DropdownMenuExample() {
  const [notifications, setNotifications] = useState(true);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">
          <Settings />
          Workspace options
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center">
        <DropdownMenuLabel>Make yourself at home</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked={notifications} onCheckedChange={setNotifications}>
          Notifications
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TooltipExample() {
  return (
    <div className="flex items-center gap-3">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Notification preferences">
            <Bell />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Keep up with your workspace</TooltipContent>
      </Tooltip>
      <span className="text-sm text-muted-foreground">Hover or focus to take a peek.</span>
    </div>
  );
}

export function PopoverExample() {
  const id = useId();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <Settings />
          Display preferences
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 space-y-4">
        <div>
          <h4 className="font-medium">A space that feels like you</h4>
          <p className="mt-1 text-sm text-muted-foreground">Adjust your preview preferences.</p>
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor={id}>Show activity</Label>
          <Switch id={id} defaultChecked />
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function DialogExample() {
  const id = useId();
  const [name, setName] = useState('My next project');
  const [saved, setSaved] = useState('');
  return (
    <div className="space-y-3">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">Edit project</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make it your own</DialogTitle>
            <DialogDescription>This example saves the name in this preview only.</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setSaved(name);
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor={id}>Project name</Label>
              <Input
                id={id}
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={80}
              />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Close
                </Button>
              </DialogClose>
              <Button type="submit">Save name</Button>
            </DialogFooter>
            <p role="status" className="text-sm text-muted-foreground">
              {saved && `Saved as “${saved}”.`}
            </p>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function AlertDialogExample() {
  const [archived, setArchived] = useState(false);
  return (
    <div className="space-y-3">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="outline" disabled={archived}>
            Archive example
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archive this example?</AlertDialogTitle>
            <AlertDialogDescription>
              This only changes the demo. No project data will be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep example</AlertDialogCancel>
            <AlertDialogAction onClick={() => setArchived(true)}>Archive</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {archived && (
        <p role="status" className="text-sm text-muted-foreground">
          Example archived.{' '}
          <button className="text-link" onClick={() => setArchived(false)}>
            Undo
          </button>
        </p>
      )}
    </div>
  );
}

export function SheetExample() {
  const [enabled, setEnabled] = useState(true);
  const id = useId();
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open settings panel</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Your workspace</SheetTitle>
          <SheetDescription>A little space for your preferences.</SheetDescription>
        </SheetHeader>
        <div className="flex items-center justify-between gap-4 px-4 py-6">
          <Label htmlFor={id}>Email updates</Label>
          <Switch id={id} checked={enabled} onCheckedChange={setEnabled} />
        </div>
        <SheetFooter>
          <SheetClose asChild>
            <Button>Done</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function AlertExample() {
  return (
    <Alert>
      <ShieldCheck />
      <AlertTitle>You’re all set</AlertTitle>
      <AlertDescription>Your building blocks are ready for their next chapter.</AlertDescription>
    </Alert>
  );
}

export function ProgressExample() {
  const [value, setValue] = useState(40);
  return (
    <div className="w-full space-y-4">
      <div className="flex justify-between text-sm">
        <span>Example progress</span>
        <output>{value}%</output>
      </div>
      <Progress value={value} aria-label="Example progress" />
      <Button variant="outline" size="sm" onClick={() => setValue(value >= 100 ? 0 : value + 20)}>
        {value >= 100 ? 'Start again' : 'Advance progress'}
      </Button>
    </div>
  );
}

export function SkeletonExample() {
  return (
    <div
      className="flex w-full items-center gap-4"
      role="status"
      aria-label="Example loading placeholder"
    >
      <Skeleton className="size-12 shrink-0 rounded-full" />
      <div className="w-full space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <span className="sr-only">Loading example content…</span>
    </div>
  );
}

export function SpinnerExample() {
  return (
    <div className="flex flex-wrap items-center gap-5">
      <Spinner className="size-6" aria-label="Loading example" />
      <Button disabled>
        <Spinner aria-hidden="true" />
        Saving changes…
      </Button>
    </div>
  );
}

export function ToastExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          toast.success('Changes saved', {
            description: 'Your preview is ready for its next chapter.',
          })
        }
      >
        Success toast
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          toast.error('Something needs attention', {
            description: 'This is an example error. Your data is safe.',
          })
        }
      >
        Error toast
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onClick={() =>
          toast('Example archived', {
            action: { label: 'Undo', onClick: () => toast.success('Example restored') },
          })
        }
      >
        Toast with action
      </Button>
    </div>
  );
}

export function TableExample() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Project</TableHead>
          <TableHead className="text-right">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[
          ['Brand exploration', 'In progress'],
          ['A new direction', 'Draft'],
          ['First prototype', 'Ready'],
        ].map(([name, status]) => (
          <TableRow key={name}>
            <TableCell className="font-medium">{name}</TableCell>
            <TableCell className="text-right">
              <Badge variant="secondary">{status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
