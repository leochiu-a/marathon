"""Rebuilds the full-marathon outline (lon/lat) in src/route.json, used by the minimap. The half-marathon outline there was traced by hand and is kept."""
import json, math, time, urllib.request
# Legs on ordinary streets/paths are snapped with OSM foot routing; the viaduct has no foot route so it is straight-lined.
street1=[(121.5638,25.0375),(121.5440,25.0378),(121.5200,25.0388),(121.5178,25.0375),(121.5180,25.0345),(121.5225,25.0335),(121.5215,25.0310),(121.5165,25.0330),(121.5085,25.0362),(121.5095,25.0440),(121.5117,25.0470),(121.5130,25.0462),(121.5125,25.0405),(121.5175,25.0392),(121.5225,25.0520),(121.5226,25.0630),(121.5245,25.0745),(121.5265,25.0795),(121.5330,25.0845),(121.5490,25.0800),(121.5600,25.0795),(121.5700,25.0775)]
viaduct=[(121.5745,25.0720),(121.5760,25.0655),(121.5800,25.0610),(121.5900,25.0600),(121.6000,25.0590),(121.6090,25.0570),(121.6160,25.0570)]
street2=[(121.6165,25.0580),(121.6160,25.0530),(121.6085,25.0545),(121.5950,25.0530),(121.5800,25.0525),(121.5730,25.0600),(121.5690,25.0680),(121.5640,25.0740),(121.5690,25.0680),(121.5690,25.0600),(121.5655,25.0590),(121.5655,25.0517),(121.5520,25.0516)]
def L(p):
    return sum(math.hypot((b[0]-a[0])*math.cos(math.radians(25.05)),b[1]-a[1])*111320 for a,b in zip(p,p[1:]))
def leg(a,b):
    u=f"https://routing.openstreetmap.de/routed-foot/route/v1/foot/{a[0]},{a[1]};{b[0]},{b[1]}?overview=full&geometries=geojson"
    r=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"course-outline-script"}))
    g=json.load(r)["routes"][0]["geometry"]["coordinates"]
    # A much longer route means the waypoint snapped to the far side of a road: keep the straight line.
    return g if L(g)<1.25*L([a,b]) else [a,b]
def route(p):
    out=[]
    for a,b in zip(p,p[1:]): out+=leg(a,b); time.sleep(.3)
    print(round(L(out))); return out
a,b=route(street1),route(street2); full=a+viaduct+b
print("total",round(L(full)))
out=[full[0]]; 
for p in full[1:]:
    if L([out[-1],p])>60: out.append(p)
routes=json.load(open("src/route.json")); routes["full"]=[[round(x,5),round(y,5)] for x,y in out]
json.dump(routes,open("src/route.json","w")); print(len(out))
