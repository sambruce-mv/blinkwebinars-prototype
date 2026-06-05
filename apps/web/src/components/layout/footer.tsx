export function Footer() {
  return (
    <footer className="border-t py-6">
      <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} Mindvalley AI Advanced. All rights reserved.
      </div>
    </footer>
  );
}
