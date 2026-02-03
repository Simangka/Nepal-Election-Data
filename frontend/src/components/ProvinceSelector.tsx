import { useState } from 'react';
import { 
  MapPin, 
  Users, 
  ChevronRight, 
  Mountain, 
  Building2, 
  Trees, 
  Waves,
  Compass,
  Flag,
  X
} from 'lucide-react';
import { cn } from '../utils';

interface ProvinceSelectorProps {
  onProvinceSelect?: (provinceId: number | null) => void;
  selectedProvince?: number | null;
  candidateCounts?: Record<number, number>;
  compact?: boolean;
}

const provinces = [
  { 
    id: 1, 
    name: 'कोशी', 
    name_en: 'Koshi',
    description: 'Eastern Nepal',
    color: 'from-rose-500 to-pink-600',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200',
    hoverColor: 'hover:border-rose-400',
    icon: Mountain,
    districts: 14,
    area: '25,905 km²'
  },
  { 
    id: 2, 
    name: 'मधेश', 
    name_en: 'Madhesh',
    description: 'Southern Plains',
    color: 'from-emerald-500 to-teal-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    hoverColor: 'hover:border-emerald-400',
    icon: Waves,
    districts: 8,
    area: '9,661 km²'
  },
  { 
    id: 3, 
    name: 'बागमती', 
    name_en: 'Bagmati',
    description: 'Central Valley',
    color: 'from-blue-500 to-indigo-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    hoverColor: 'hover:border-blue-400',
    icon: Building2,
    districts: 13,
    area: '20,300 km²'
  },
  { 
    id: 4, 
    name: 'गण्डकी', 
    name_en: 'Gandaki',
    description: 'West-Central',
    color: 'from-violet-500 to-purple-600',
    bgColor: 'bg-violet-50',
    borderColor: 'border-violet-200',
    hoverColor: 'hover:border-violet-400',
    icon: Mountain,
    districts: 11,
    area: '21,856 km²'
  },
  { 
    id: 5, 
    name: 'लुम्बिनी', 
    name_en: 'Lumbini',
    description: 'Western Region',
    color: 'from-amber-500 to-orange-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    hoverColor: 'hover:border-amber-400',
    icon: Trees,
    districts: 12,
    area: '19,271 km²'
  },
  { 
    id: 6, 
    name: 'कर्णाली', 
    name_en: 'Karnali',
    description: 'Mid-Western',
    color: 'from-cyan-500 to-sky-600',
    bgColor: 'bg-cyan-50',
    borderColor: 'border-cyan-200',
    hoverColor: 'hover:border-cyan-400',
    icon: Mountain,
    districts: 10,
    area: '27,984 km²'
  },
  { 
    id: 7, 
    name: 'सुदूरपश्चिम', 
    name_en: 'Sudurpashchim',
    description: 'Far-Western',
    color: 'from-fuchsia-500 to-pink-600',
    bgColor: 'bg-fuchsia-50',
    borderColor: 'border-fuchsia-200',
    hoverColor: 'hover:border-fuchsia-400',
    icon: Compass,
    districts: 9,
    area: '19,915 km²'
  },
];

export default function ProvinceSelector({ 
  onProvinceSelect, 
  selectedProvince,
  candidateCounts = {},
  compact = false
}: ProvinceSelectorProps) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  // Compact Mode: Horizontal Scrollable List
  if (compact) {
    return (
      <div className="w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-semibold text-gray-900">
              Filter by Province
            </h3>
          </div>
          {selectedProvince && (
            <button
              onClick={() => onProvinceSelect?.(null)}
              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>

        {/* Compact Province Pills */}
        <div className="flex flex-wrap gap-2">
          {provinces.map((province) => {
            const isSelected = selectedProvince === province.id;
            const count = candidateCounts[province.id] || 0;
            
            return (
              <button
                key={province.id}
                onClick={() => onProvinceSelect?.(isSelected ? null : province.id)}
                className={cn(
                  "group flex items-center gap-2 px-3 py-2 rounded-lg border transition-all duration-200",
                  "text-sm font-medium",
                  isSelected
                    ? "bg-blue-600 border-blue-600 text-white shadow-md"
                    : "bg-white border-gray-200 text-gray-700 hover:border-blue-300 hover:bg-blue-50"
                )}
              >
                <span 
                  className={cn(
                    "w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold",
                    isSelected ? "bg-white/20 text-white" : "bg-gradient-to-br text-white",
                    !isSelected && province.color
                  )}
                >
                  {province.id}
                </span>
                <span className="hidden sm:inline">{province.name}</span>
                <span className="sm:hidden">{province.id}</span>
                {count > 0 && (
                  <span className={cn(
                    "text-xs px-1.5 py-0.5 rounded-full",
                    isSelected ? "bg-white/20" : "bg-gray-100 text-gray-600"
                  )}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Province Info */}
        {selectedProvince && (
          <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
            <span>Showing results for:</span>
            <span className="font-semibold text-blue-700">
              {provinces.find(p => p.id === selectedProvince)?.name}
            </span>
            <span className="text-gray-400">|</span>
            <span>{provinces.find(p => p.id === selectedProvince)?.districts} districts</span>
          </div>
        )}
      </div>
    );
  }

  // Full Mode: Original Card Layout
  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg mb-4">
          <Flag className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          Select a Province
        </h2>
        <p className="text-gray-600 max-w-lg mx-auto">
          Choose from Nepal's 7 provinces to explore candidates and election results
        </p>
        
        {selectedProvince && (
          <button
            onClick={() => onProvinceSelect?.(null)}
            className="mt-4 text-sm text-blue-600 hover:text-blue-800 underline font-medium"
          >
            ← View all provinces
          </button>
        )}
      </div>

      {/* Province Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {provinces.map((province) => {
          const isSelected = selectedProvince === province.id;
          const isHovered = hoveredId === province.id;
          const count = candidateCounts[province.id] || 0;
          const Icon = province.icon;
          
          return (
            <button
              key={province.id}
              onClick={() => onProvinceSelect?.(province.id)}
              onMouseEnter={() => setHoveredId(province.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={cn(
                "relative group p-5 rounded-xl border-2 text-left transition-all duration-300",
                "transform hover:scale-[1.02] hover:shadow-lg",
                province.bgColor,
                province.borderColor,
                province.hoverColor,
                isSelected && "ring-2 ring-offset-2 ring-blue-500 shadow-xl scale-[1.02]"
              )}
            >
              {/* Number Badge */}
              <div className={cn(
                "absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md",
                "bg-gradient-to-br",
                province.color
              )}>
                {province.id}
              </div>

              {/* Icon */}
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center mb-3",
                "bg-gradient-to-br text-white shadow-md",
                province.color
              )}>
                <Icon className="w-6 h-6" />
              </div>

              {/* Content */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">
                  {province.name}
                </h3>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  {province.name_en}
                </p>
                <p className="text-xs text-gray-500 mb-3">
                  {province.description}
                </p>

                {/* Stats */}
                <div className="flex items-center gap-3 text-xs text-gray-600">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {province.districts} districts
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {count > 0 ? `${count} candidates` : 'View all'}
                  </span>
                </div>
              </div>

              {/* Hover Arrow */}
              <div className={cn(
                "absolute bottom-4 right-4 transition-all duration-300",
                isHovered || isSelected ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"
              )}>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>

              {/* Selected Indicator */}
              {isSelected && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-b-xl" />
              )}
            </button>
          );
        })}
      </div>

      {/* Summary Stats */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">7</p>
          <p className="text-xs text-gray-600">Provinces</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">77</p>
          <p className="text-xs text-gray-600">Districts</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">165</p>
          <p className="text-xs text-gray-600">Constituencies</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">3,406</p>
          <p className="text-xs text-gray-600">Candidates</p>
        </div>
      </div>
    </div>
  );
}
