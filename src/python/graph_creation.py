import dash
from dash import html, dcc, Input, Output, State
import dash_cytoscape as cyto
import dash_bootstrap_components as dbc

import string
import random

app = dash.Dash(__name__, external_stylesheets=[dbc.themes.BOOTSTRAP])

FILE_PATH = 'graph_data.txt'

def generate_random_position():
    """Generate a random position for the new nodes."""
    x_pos = random.randint(-200, 200)  
    y_pos = random.randint(-200, 200)  
    return {'x': x_pos, 'y': y_pos}

init_position = generate_random_position()

initial_elements = [
    {'data': {'id': 'S', 'label': 'S'},'position': {'x': init_position['x']-100 , 'y': init_position['y']}},  # Nœud source
    {'data': {'id': 'T', 'label': 'T'},'position': {'x': init_position['x']+100 , 'y': init_position['y']}}   # Nœud puits
]



app.layout = html.Div([
    # Suivi du thème courant (clair/sombre)
    dcc.Store(id='theme-store', data='light'),
    # Suivi du nombre de nœuds
    dcc.Store(id='node-counter', data=0),
    # Correspondance lettre de nœud → numéro
    dcc.Store(id='node-map' , data = {"S":0 , "T":1}),

    # Conteneur principal
    html.Div([
        # Section de visualisation du graphe
        html.Div([
            cyto.Cytoscape(
                id='cytoscape-graph',
                elements=initial_elements,
                layout={'name': 'preset'},
                style={'width': '100%', 'height': '100%', 'backgroundColor': '#f9f9f9'},
                zoomingEnabled=True,
                maxZoom=2,
                minZoom=0.5,
                zoom=1, 
                pan={'x': 0, 'y': 0},  # Position de défilement initiale
                tapNodeData={'event': 'tapNode'},
                stylesheet=[
                    # Styles des nœuds
                    {
                        'selector': 'node',
                        'style': {
                            'label': 'data(label)', 
                            'width': '30px',
                            'height': '30px',
                            'background-color': '#808080' # Gris par défaut
                        }
                    },
                    # Style du nœud source (S)
                    {
                        'selector': 'node[id="S"]',
                        'style': {
                            'background-color': '#0074D9', # Bleu pour le nœud source
                        }
                    },
                    # Style du nœud puits (T)
                    {
                        'selector': 'node[id="T"]',
                        'style': {
                            'background-color': '#FF4136', # Rouge pour le nœud puits
                        }
                    },
                    # Styles des arêtes
                    {
                        'selector': 'edge',
                        'style': {
                            'width': 3,
                            'line-color': '#000000',  # Couleur des arêtes : noir
                            'curve-style': 'bezier',  # Courbe de Bézier
                            'target-arrow-color': '#000000', 
                            'target-arrow-shape': 'triangle',
                            'label': 'data(label)',  # Poids/capacité de l'arête
                            'font-size': 16,  
                            'color': '#000000',  
                            'text-background-opacity': 1,
                            'text-background-color': 'orange',  # Fond orange pour l'étiquette
                            'text-border-radius': 5, 
                        }
                    },
                    # Styles des étiquettes d'arêtes
                    {
                        'selector': 'edge[label]',
                        'style': {
                            'text-visibility': 'visible',
                            'text-valign': 'top',
                            'text-halign': 'center',
                            #'text-margin-y': -10,  # Pour déplacer le texte 10px au-dessus de l'arête
                        }
                    }
                ]
            )
        ], style={'width': '80%', 'height': '100%', 'float': 'left', 'borderRight': '4px solid #ddd'}),

        # Control Panel Section
        html.Div([
            # Bouton bascule clair/sombre
            html.Div([
                html.Button(
                    id='theme-toggle-btn',
                    className='btn btn-light',
                    children='🌙 Mode sombre'
                ),
            ], className='mb-4'),

            # Icônes
            html.Div([
                # Icône nœud
                html.Div([
                    html.Button(id='node-icon-btn', className='btn btn-light', children='🔵 Noeud'),
                ], className='mb-4'),
                # Icône arête
                html.Div([
                    html.Button(id='edge-icon-btn', className='btn btn-light', children='🔗 Arête'),
                    html.Div(id='edge-popup', style={'display': 'none'}, children=[
                        dcc.Input(id='edge-source', type='text', placeholder='Source Node', className='mb-2'),
                        dcc.Input(id='edge-target', type='text', placeholder='Target Node', className='mb-2'),
                        dcc.Input(id='edge-value', type='number', placeholder='Edge Value'),
                        html.Button('Add Edge', id='add-edge-btn', className='btn btn-primary mt-2'),
                        html.Div(id='edge-error-message', style={'display': 'none'}, children=[
                            html.Button('Erreur : L’arête existe déjà ou les nœuds sont invalides !', id='error-btn', className='btn btn-danger mt-4')
                        ]),
                    ], className='p-3 border rounded bg-white shadow'),
                ], className='mb-4'),

                # Bouton réinitialiser le graphe
                html.Div([
                    html.Button('Réinitialiser', id='clear-graph-btn', className='btn btn-danger mt-4'),
                ], className='mb-4'),
                # Bouton retour
                html.Div([
                    html.Button('Retour', id='previous-btn', className='btn btn-info mt-4'),  # 'info' donne la couleur bleu clair
                ], className='mb-4'),
                # Bouton confirmer
                html.Div([
                    html.Button('Confirmer', id='confirm-btn', className='btn btn-success mt-4'),  # Styled as green "success" button
                ], className='mb-4'), 
            ], style={'padding': '10px'}),

            #Temporary message section
            html.Div(id='temporary-message', style={'display': 'none'}),
            dcc.Interval(
                id='reset-message-interval',
                interval=2000,  # 2 secondes
                n_intervals=0,
                disabled=True  # désactivé initialement
            ),
        ], id='control-panel', style={'width': '20%', 'height': '100%', 'float': 'right', 'backgroundColor': '#f5f5f5', 'padding': '20px'})
    ], style={'height': '100vh', 'display': 'flex', 'flexDirection': 'row'}),
])


@app.callback(
    [Output('confirm-btn', 'children'),  # texte du bouton confirmer
     Output('temporary-message', 'style'),  # affichage du message temporaire
     Output('reset-message-interval', 'disabled')],  # anti-rebond du message temporaire

    [Input('confirm-btn', 'n_clicks'),
    Input('reset-message-interval', 'n_intervals')],

    [State('cytoscape-graph', 'elements'), 
    State('node-counter', 'data'),
    State('node-map', 'data')]
)

def generate_file(n_clicks, n_intervals, elements, node_count, node_map):

    ctx = dash.callback_context
    if not ctx.triggered:
        return 'Confirmer', {'display': 'none'}, True
    
    trigger = ctx.triggered[0]['prop_id']

    edges = [
        (edge['data']['source'], edge['data']['target'], edge['data'].get('label', 0))  # Poids par défaut : 0
        for edge in elements if edge['data'].get('source') and edge['data'].get('target')
    ]

    if 'confirm-btn' in trigger:
        if not edges: # no edge present
            return 'Aucune arête à enregistrer !', {'display': 'block'}, False  #Temporary message
        else :
            num_nodes = node_count + 2 

            content = f"{num_nodes}\n"
            for source, target, weight in edges:
                source_num = node_map[source]
                target_num = node_map[target]

                content += f"{source_num} {target_num} {weight}\n"

            with open(FILE_PATH, 'w') as file:
                file.write(content)

            print(f"File saved at {FILE_PATH}")

            return 'Graphe enregistré !', {'display': 'block'}, False  # Message temporaire

    if 'reset-message-interval' in trigger : 
        return 'Confirmer', {'display': 'none'}, True


@app.callback(
    Output('theme-store', 'data'),
    Input('theme-toggle-btn', 'n_clicks'),
    State('theme-store', 'data')
)
def toggle_theme(n_clicks, current_theme):
    if n_clicks is None:
        return current_theme
    return 'dark' if current_theme == 'light' else 'light'

#Update graph style
@app.callback(
    Output('cytoscape-graph', 'style'),
    Input('theme-store', 'data')
)
def update_graph_style(theme):
    if theme == 'dark':
        return {'backgroundColor': '#333'}
    return {'backgroundColor': '#f9f9f9'}

#Mise à jour du style du panneau de contrôle
@app.callback(
    Output('control-panel', 'style'),
    Input('theme-store', 'data')
)
def update_control_panel_style(theme):
    if theme == 'dark':
        return {'backgroundColor': '#444', 'color': 'white', 'padding': '20px', 'width': '20%'}
    return {'backgroundColor': '#f5f5f5', 'color': 'black', 'padding': '20px', 'width': '20%'}

@app.callback(
    Output('theme-toggle-btn', 'children'),
    Input('theme-store', 'data')
)
def update_button_text(theme):
    return '🌙 Mode sombre' if theme == 'light' else '☀️ Mode clair'



def get_next_letter(index):
    letters = [ch for ch in string.ascii_uppercase if ch not in {'S', 'T'}]  # S et T exclus car réservés aux nœuds initiaux
    result = ""

    while index >= 0:
        result = letters[index % len(letters)] + result
        index = index // len(letters) - 1  

    return result



@app.callback(
    [Output('cytoscape-graph', 'elements'),
    Output('node-counter', 'data'),
    Output('edge-error-message', 'style'),
    Output('node-map', 'data')],
    
    [Input('node-icon-btn', 'n_clicks'),
    Input('add-edge-btn', 'n_clicks'),
    Input('clear-graph-btn', 'n_clicks'),
    Input('previous-btn', 'n_clicks')],

    [State('cytoscape-graph', 'elements'),
    State('node-counter', 'data'),
    State('node-map', 'data'),
    State('edge-source', 'value'),
    State('edge-target', 'value'),
    State('edge-value', 'value')]
)
def update_graph(add_node_clicks, add_edge_clicks, clear_clicks, previous_clicks, elements, node_count, node_map, edge_source, edge_target, edge_value):
    ctx = dash.callback_context

    if elements is None:
        elements = []  

    if not ctx.triggered:
        return elements , node_count, {'display': 'none'} , node_map

    trigger = ctx.triggered[0]['prop_id']

    # État précédent
    if 'previous-btn' in trigger :

        if len(elements) > 2 : 
            last_el = elements.pop()

            if 'source' in last_el['data'] and 'target' in last_el['data']: #edge detected
                node_num = node_count
            else :
                node_num = node_count-1
                node_id = last_el['data']['id']
                node_map.pop(node_id, None)

            return elements, node_num, {'display': 'none'}, node_map
        
    # Réinitialisation du graphe
    if 'clear-graph-btn' in trigger:
        return initial_elements, 0, {'display': 'none'} , {"S": 0, "T": 1}  # Réinitialisation : ne conserve que S et T

    # Ajout d'un nœud
    if 'node-icon-btn' in trigger : 
        node_label = get_next_letter(node_count)
        new_node = {
            'data': {'id': node_label, 'label': node_label},
            'position': generate_random_position()
        }
        elements.append(new_node)

        # Mise à jour de la correspondance nœud → numéro
        node_map[node_label] = node_count + 2 

        
        return elements, node_count + 1, {'display': 'none'}, node_map
    
    # Ajout d'une arête
    elif 'add-edge-btn' in trigger and edge_source and edge_target and edge_value :
        existing_node_ids = [node['data']['id'] for node in elements if 'source' not in node['data'] and 'target' not in node['data']]
        edge_exist = any(
            edge['data']['source'] == edge_source and edge['data']['target'] == edge_target
            for edge in elements if 'source' in edge['data'] and 'target' in edge['data']
        )

        if edge_source in existing_node_ids and edge_target in existing_node_ids and not edge_exist:
            elements.append({
                'data': {   
                    'source': edge_source,
                    'target': edge_target,
                    'label': str(edge_value)
                }
            })
            return elements, node_count, {'display': 'none'}, node_map
        else:
            # Afficher le message d'erreur pour arête invalide
            return elements, node_count, {'display': 'block'}, node_map


    return elements, node_count, {'display': 'none'}, node_map


# Basculer l'affichage du popup d'arête
@app.callback(
    Output('edge-popup', 'style'),
    Input('edge-icon-btn', 'n_clicks'),
    State('edge-popup', 'style')
)
def toggle_edge_popup(n_clicks, style):
    if n_clicks:
        style = {'display': 'block'} if style['display'] == 'none' else {'display': 'none'}
    return style


# Mise à jour du style du popup
@app.callback(
    Output('edge-popup', 'className'),
    Input('theme-store', 'data')
)
def update_popup_styles(theme):
    if theme == 'dark':
        edge_popup_style = 'p-3 border rounded bg-dark text-light'
    else:
        edge_popup_style = 'p-3 border rounded bg-white text-dark'
    
    return edge_popup_style


if __name__ == '__main__':
    app.run_server(debug=True)

