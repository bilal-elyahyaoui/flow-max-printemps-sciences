from graph_execution import load_graph
from ford_fulkerson import FordFulkerson
from push_relabel import PushRelabel
import time

FILE_PATHS = [
    'data/graph_500_700_1_100.txt',
    'data/graph_500_1000_1_100.txt',
    'data/graph_1000_1500_1_100.txt',
    'data/graph_1000_4000_1_100.txt',
    'data/graph_5000_6000_1_100.txt',
    'data/graph_5000_10000_1_100.txt',
]

def run_algo(path):
    vertices, edges = load_graph(path)
    ff_graph = FordFulkerson(vertices)
    pr_graph = PushRelabel(vertices)

    for u, v, cap in edges:
        ff_graph.add_edge(u, v, cap)
        pr_graph.add_edge(u, v, cap)

    print(f"results for {path}")

    start_time = time.time()
    ff_result = ff_graph.get_max_flow(0, 1)
    ff_time = (time.time() - start_time) * 1000
    print(f"Ford Fulkerson : {ff_result}")
    print(f"Time taken for Ford Fulkerson : {ff_time:.3f} ms")

    start_time = time.time()
    pr_result = pr_graph.get_max_flow(0, 1)
    pr_time = (time.time() - start_time) * 1000
    print(f"Push & Relabel : {pr_result}")
    print(f"Time taken for Push & Relabel : {pr_time:.3f} ms")


for path in FILE_PATHS:
    run_algo(path)
