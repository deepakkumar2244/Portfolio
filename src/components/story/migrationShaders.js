export const quadVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`;

export const atmosphere = /* glsl */ `
  varying vec2 vUv;
  uniform float phase, time, aspect, chapter;
  uniform sampler2D art, moon, frost;
  uniform bool hasArt, hasMoon, hasFrost;
  float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 p) {
    vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
  }
  float cloud(vec2 p) {
    return .53*noise(p)+.25*noise(p*2.04)+.13*noise(p*4.11)+.07*noise(p*8.3);
  }
  void main() {
    vec2 uv=vUv;
    vec2 q=(uv-.5)*vec2(aspect,1.);
    float n=cloud(q*4.+vec2(time*.018,phase*.5));
    float halo=exp(-dot(q,q)*6.);
    vec3 col=vec3(.13,.13,.14);
    if(chapter < .5) {
      float sky=hasArt ? dot(texture2D(art,uv*.77+.115).rgb,vec3(.299,.587,.114)) : .35+n*.4;
      col=vec3((.12 + sky*.56 + halo*.45) * (.8+.18*n));
      col=mix(col,vec3(.98,.97,.94),pow(halo,2.)*.45);
    } else if(chapter < 1.5) {
      vec2 m=q-vec2(.25*min(aspect,1.)-phase*.32,.11);
      float d=length(m), r=.205; vec2 s=m/r;
      float lambert=.30+.70*max(0.,dot(normalize(vec3(s,sqrt(max(0.,1.-dot(s,s))))),normalize(vec3(-.57,.64,.65))));
      float tex=hasMoon ? dot(texture2D(moon,vec2(fract(.48+phase*.07+s.x*.25),.48+s.y*.38)).rgb,vec3(.30,.59,.11)) : .55+cloud(s*4.)*.35;
      col=vec3(.11+n*.14)+vec3(.29)*exp(-17.*d);
      col=mix(col,vec3(.46+tex*.45)*lambert,1.-smoothstep(r-.003,r+.003,d));
    } else if(chapter < 2.5) {
      vec2 dUV=vec2(uv.x,mix(.27,.88,uv.y)-phase*.10);
      vec3 matte=hasArt ? vec3(dot(texture2D(art,dUV).rgb,vec3(.299,.587,.114))) : vec3(.24+n*.33);
      float horizon=mix(.34,.65,phase);
      vec2 ice=vec2(q.x/(.19+abs(uv.y-horizon)),(horizon-uv.y)*13.);
      float crack=pow(1.-abs(sin(cloud(ice*3.)*22.)),14.);
      vec3 surface=vec3(.20+n*.22+crack*.20);
      col=mix(surface,matte*.92,smoothstep(horizon-.02,horizon+.10,uv.y));
      col=mix(col,vec3(.08,.09,.10)+surface*.65,smoothstep(.73,1.,phase));
    } else {
      float sky=hasArt ? dot(texture2D(art,uv*.85+.075).rgb,vec3(.299,.587,.114)) : n;
      col=vec3(.13+sky*.29)+vec3(.24)*halo;
      if(hasFrost) {
        vec2 xy=(q-vec2(-.23,.08))*(1.+phase*2.5)+.5;
        float flake=texture2D(frost,clamp(xy*vec2(.5)+vec2(0.,.5),.001,.999)).r;
        col+=vec3(flake*(1.-smoothstep(.2,.49,length(xy-.5)))*(1.-smoothstep(.05,.57,phase))*.7);
      }
    }
    gl_FragColor=vec4(col,1.);
  }
`;

export const composite = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D fromScene, toScene;
  uniform float blend, mode, aspect, time, strength;
  uniform vec2 cursor, wind;
  float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  void main() {
    vec2 uv=vUv;
    vec2 d=(uv-cursor)*vec2(aspect,1.);
    vec2 warp=wind*exp(-dot(d,d)*29.)*.018*strength;
    uv-=warp;
    vec2 center=mode>2.5 ? vec2(.29,.44):vec2(.5);
    vec2 q=(uv-center)*vec2(aspect,1.);
    float radius=length(q); float mask=0.;
    if(mode>.5 && mode<1.5) {
      float r=mix(-.24,length(vec2(.5*aspect,.5))+.36,blend);
      mask=1.-smoothstep(r-.16,r+.16,radius);
    } else if(mode>1.5 && mode<2.5) {
      float edge=uv.y+(uv.x-.5)*.24*(1.-blend);
      mask=1.-smoothstep(-.014,.014,edge-mix(-.18,1.18,blend));
    } else if(mode>2.5) {
      float r=mix(-.05,length(vec2(.78*aspect,.65))+.09,blend);
      float pulse=sin(blend*3.14159);
      mask=1.-smoothstep(r-.05,r+.025,radius);
      uv=center+(uv-center)*(1.-.38*pulse*exp(-radius*1.1));
      uv+=q/(radius+.08)*cos(radius*48.-time*6.)*.009*pulse;
    }
    vec2 chroma=warp*.32;
    vec3 a=texture2D(fromScene,uv).rgb;
    a.r=texture2D(fromScene,uv+chroma).r;
    a.b=texture2D(fromScene,uv-chroma).b;
    vec3 b=texture2D(toScene,uv).rgb;
    vec3 col=mix(a,b,clamp(mask,0.,1.));
    float vignette=smoothstep(.27,.94,length((vUv-.5)*vec2(1.05,1.)));
    col=mix(col,vec3(.060,.057,.063),vignette*.64);
    col+=(hash(gl_FragCoord.xy+floor(time*23.))-.5)*.068;
    gl_FragColor=vec4(col,1.);
  }
`;
