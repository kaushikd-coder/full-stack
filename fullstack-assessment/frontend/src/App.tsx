import { useState, useEffect, useRef } from 'react';
import './App.css';
import { Sidebar } from './components/Sidebar';
import { CandidateCard } from './components/CandidateCard';
import { Pagination } from './components/Pagination';
import type { Candidate } from './types/candidate';

function App() {
  const [searchValue, setSearchValue] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'last_activity' | 'name'>('last_activity');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState<{
    application_type: string[];
    source: string[];
  }>({
    application_type: [],
    source: [],
  });

  const isInitialMount = useRef(true);
  const prevPage = useRef(currentPage);

  const fetchCandidates = async (page: number) => {
    setIsLoading(true);
    setError(null);
    try {


      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('per_page', '5');
      params.set('sort_by', sortBy);
      params.set('sort_order', sortOrder);

      if (searchValue) {
        params.set('search', searchValue);
      }


      filters.application_type.forEach((v) => params.append('application_type', v));
      filters.source.forEach((v) => params.append('source', v));


      console.log(`Fetching: /api/candidates?${params.toString()}`);

      const response = await fetch(`http://localhost:8000/api/candidates?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch candidates');
      }

      const data = await response.json();
      console.log('Response data:', data);

      setCandidates(data.candidates);
      setTotalPages(data.total_pages);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching candidates:', err);
    } finally {
      setIsLoading(false);
    }

  };

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      fetchCandidates(currentPage);
    } else if (prevPage.current !== currentPage) {
      fetchCandidates(currentPage);
      prevPage.current = currentPage;
    }
  }, [currentPage]);

  useEffect(() => {
    setCurrentPage(1);
    fetchCandidates(1);
  }, [searchValue, sortBy, sortOrder, filters]);

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
  };

  const handleFilterChange = (filterType: 'application_type' | 'source', value: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: checked
        ? [...prev[filterType], value]
        : prev[filterType].filter(item => item !== value)
    }));
    // setCurrentPage(1);
  };
  
  const handleResetFilters = () => {
    setFilters({ application_type: [], source: [] });
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    if (page !== currentPage && page >= 1 && page <= totalPages) {
      console.log('Changing to page:', page);
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8f7]">
      {/* Page Title */}
      <h1 className="text-[34.59px] font-normal text-[#15372c] px-6 pt-4 pb-3 leading-[46.67px]">All Candidates</h1>

      <div className="flex">
        {/* Sidebar with pre-built components */}
        <Sidebar
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          onFilterChange={handleFilterChange}
          selectedFilters={filters}
          onResetFilters={handleResetFilters}
        />

        {/* Main Content */}
        <main className="flex-1 px-6">

          {/* Results Summary */}
          <div className="mb-4 flex items-center justify-between mt-[9px]">
            <div className="flex items-center gap-4">
              <p className="text-[13.8px] text-[#222222]">
                {total > 0 ? (
                  <>
                    Showing {Math.min((currentPage - 1) * 5 + 1, total)}-
                    {Math.min(currentPage * 5, total)} of {total} candidates
                  </>
                ) : (
                  'No candidates found'
                )}
              </p>
            </div>

          </div>

          {/* Candidate List Header */}
          <div className="bg-neutral-50 border border-[#e1e1e1] border-b-0 rounded-t mb-0">
            <div className="grid grid-cols-[360px_1fr] h-10">
              <button
                onClick={() => {
                  setSortBy('name');
                  setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                }}
                className="px-[15px] text-[12.4px] font-normal text-[#909090] flex items-center border-r border-[#e1e1e1] hover:bg-gray-100"
              >
                Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => {
                  setSortBy('last_activity');
                  setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                }}
                className="px-[15px] text-[12.4px] font-normal text-[#909090] flex items-center hover:bg-gray-100"
              >
                Last Activity {sortBy === 'last_activity' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
            </div>
          </div>

          {/* Candidate List */}
          {error ? (
            <p className="text-center text-red-500 py-8 bg-white border border-[#e1e1e1]">
              {error}
            </p>
          ) : isLoading ? (
            <div className="bg-white border-l border-r border-[#e1e1e1]">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="animate-pulse border-b border-[#e1e1e1] p-4">
                  <div className="grid grid-cols-[360px_1fr] gap-4">
                    <div>
                      <div className="h-5 bg-gray-200 rounded w-2/3 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                    <div>
                      <div className="h-5 bg-gray-200 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : candidates.length > 0 ? (
            <div className="bg-white border-l border-r border-[#e1e1e1]">
              {candidates.map((candidate) => (
                <CandidateCard key={candidate.id} candidate={candidate} />
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8 bg-white border border-[#e1e1e1]">
              No candidates found.
            </p>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-4 border-t border-[#e1e1e1] pt-4">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
