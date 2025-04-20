import { Category } from "@shared/schema";
import { ChevronDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ContractorFilterProps {
  categories: Category[];
  selectedCategory: number | null;
  sortBy: string;
  onCategoryChange: (categoryId: number | null) => void;
  onSortChange: (sortBy: string) => void;
}

const ContractorFilter = ({
  categories,
  selectedCategory,
  sortBy,
  onCategoryChange,
  onSortChange,
}: ContractorFilterProps) => {
  // Handle category change
  const handleCategoryChange = (value: string) => {
    onCategoryChange(value && value !== "all" ? parseInt(value) : null);
  };

  // Handle sort change
  const handleSortChange = (value: string) => {
    onSortChange(value);
  };

  return (
    <div className="mt-4 md:mt-0">
      <div className="flex flex-col sm:flex-row gap-2">
        <Select 
          value={selectedCategory?.toString() || "all"} 
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id.toString()}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <Select value={sortBy} onValueChange={handleSortChange}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rating">Highest Rated</SelectItem>
            <SelectItem value="reviews">Most Reviews</SelectItem>
            <SelectItem value="name">Name (A-Z)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default ContractorFilter;
