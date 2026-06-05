import { Card, CardHeader, CardTitle, CardContent, Badge } from '@mindvalley-ai-advanced/ui';
import type { SearchResultDto } from '@mindvalley-ai-advanced/shared';

interface SearchResultsProps {
  results: SearchResultDto[];
}

export function SearchResults({ results }: SearchResultsProps) {
  if (!results.length) {
    return <p className="text-center text-muted-foreground py-10">No results found</p>;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{results.length} results found</p>
      {results.map((result, i) => (
        <Card key={i}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">{result.title}</CardTitle>
              <Badge variant="secondary">{Math.round(result.score * 100)}% match</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{result.content}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
