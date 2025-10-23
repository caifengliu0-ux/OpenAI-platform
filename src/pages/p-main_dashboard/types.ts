

export interface MenuItem {
  id: string;
  name: string;
  type: 'module' | 'function';
  parentId: string | null;
  children?: MenuItem[];
  path?: string;
  startLine?: number;
  endLine?: number;
}

export interface SearchSuggestion {
  id: string;
  name: string;
}


