'use client';

import { SearchBar } from '@/components/search/search-bar';
import { SearchResults } from '@/components/search/search-results';
import { useState } from 'react';
import type { SearchResultDto } from '@mindvalley-ai-advanced/shared';
import { apiClient } from '@/lib/api-client';

export default function SearchPage() {
  const [results, setResults] = useState<SearchResultDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (query: string) => {
    setLoading(true);
    try {
      const response = await apiClient.search(query);
      setResults(response.results);
      setSearched(true);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Search Documents</h1>
      <SearchBar onSearch={handleSearch} loading={loading} />
      {searched && <SearchResults results={results} />}
    </div>
  );
}
