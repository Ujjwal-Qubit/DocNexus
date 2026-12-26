export type NodeType = "Feature" | "Actor" | "API" | "DB_Table";

export interface GraphNode {
  id: string;
  label: string;
  type: NodeType | string;
  /** Injected by the force simulation at runtime. */
  x?: number;
  y?: number;
  degree?: number;
}

export interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  type?: string;
}

export interface GraphResponse {
  nodes: GraphNode[];
  links: GraphLink[];
}

export interface NodeRelationship {
  Source_Id?: string;
  Target_Id?: string;
  Type?: string;
}

export interface NodeDetails {
  node: {
    Object_Id: string;
    Type: string;
    Source_Chunks?: string[];
  };
  relationships?: NodeRelationship[];
}
