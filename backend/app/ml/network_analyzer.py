from typing import List, Dict, Any, Tuple
import networkx as nx
from app.schemas.account import NetworkNode, NetworkEdge, NetworkGraphResponse
from app.ml.similarity import compute_account_similarity

def build_network_graph(accounts: List[Dict[str, Any]], similarity_threshold: float = 0.72) -> NetworkGraphResponse:
    """
    Constructs a NetworkX graph from a collection of accounts.
    Nodes represent accounts (colored/categorized by risk).
    Edges represent high behavioral/textual similarity above threshold.
    Applies community detection to assign cluster IDs.
    """
    G = nx.Graph()
    
    # 1. Add Nodes
    for acc in accounts:
        acc_id = str(acc.get("account_id"))
        G.add_node(
            acc_id,
            label=acc.get("username_masked", acc_id),
            risk_score=float(acc.get("risk_score", 0.0)),
            risk_category=acc.get("risk_category", "LOW"),
            followers=int(acc.get("followers_count", 0)),
            following=int(acc.get("following_count", 0)),
            cluster_id="Cluster-0"
        )
        
    edges_list = []
    # 2. Pairwise Similarity Calculation for Edges
    n = len(accounts)
    for i in range(n):
        for j in range(i + 1, n):
            acc_i = accounts[i]
            acc_j = accounts[j]
            
            sim, reasons = compute_account_similarity(acc_i, acc_j)
            if sim >= similarity_threshold:
                source_id = str(acc_i.get("account_id"))
                target_id = str(acc_j.get("account_id"))
                
                reason_str = "; ".join(reasons) if reasons else "High metric similarity"
                G.add_edge(source_id, target_id, weight=sim, reason=reason_str)
                
                edges_list.append(NetworkEdge(
                    source=source_id,
                    target=target_id,
                    similarity=sim,
                    reason=reason_str
                ))
                
    # 3. Community / Cluster Detection (Connected components & greedy modularity)
    clusters = list(nx.connected_components(G))
    cluster_map = {}
    largest_size = 0
    
    for idx, comp in enumerate(clusters, start=1):
        c_name = f"Cluster-{idx}"
        comp_size = len(comp)
        if comp_size > largest_size and comp_size > 1:
            largest_size = comp_size
            
        for node_id in comp:
            # If component has only 1 node and no edges, designate as unclustered
            if comp_size == 1:
                cluster_map[node_id] = "Isolated"
            else:
                cluster_map[node_id] = c_name
                
    # 4. Assemble Output Nodes
    nodes_list = []
    for node_id, data in G.nodes(data=True):
        assigned_cluster = cluster_map.get(node_id, "Isolated")
        nodes_list.append(NetworkNode(
            id=node_id,
            label=data["label"],
            risk_score=data["risk_score"],
            risk_category=data["risk_category"],
            cluster_id=assigned_cluster,
            followers=data["followers"],
            following=data["following"]
        ))
        
    total_suspicious_clusters = len([c for c in clusters if len(c) >= 2])
    
    return NetworkGraphResponse(
        nodes=nodes_list,
        edges=edges_list,
        total_clusters=total_suspicious_clusters,
        largest_cluster_size=largest_size
    )
