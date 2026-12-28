/* Blauweite, Musterseite von MW Webdesign.
   Reiseglobus in WebGL, ohne Bibliothek: eine Kugel aus Punkten, Augsburg als Startpunkt,
   eine Route im Großkreis zum gewählten Ziel. Gesteuert von blauweite.js (Scrollen, Ziehen, Knöpfe). */
(function () {
    'use strict';
    var GRAD = Math.PI / 180;

    // Orte: Breite, Länge (Grad)
    var ORTE = [
        { name: 'Augsburg', b: 48.37, l: 10.90 },
        { name: 'Phang Nga', b: 8.27, l: 98.52 },
        { name: 'Baa-Atoll', b: 5.10, l: 73.00 },
        { name: 'La Digue', b: -4.36, l: 55.83 }
    ];

    function kugel(b, l) {
        var bb = b * GRAD, ll = l * GRAD;
        return [Math.cos(bb) * Math.sin(ll), Math.sin(bb), Math.cos(bb) * Math.cos(ll)];
    }

    // Umrisse der Kontinente als Polygone (Länge, Breite), von Hand vereinfacht
    var LAND = [
        [-168,66,-162,70,-140,70,-120,72,-95,72,-80,73,-62,66,-55,52,-66,45,-70,41,-76,35,-81,31,-80,25,-82,28,-90,30,-97,27,-97,21,-92,18,-87,21,-83,15,-78,9,-80,7,-85,10,-92,14,-105,20,-110,24,-112,31,-117,32,-124,40,-124,48,-133,55,-150,60,-165,60],
        [-73,78,-60,82,-30,83,-20,75,-22,70,-40,64,-50,61,-55,68],
        [-80,8,-72,12,-62,10,-50,2,-35,-5,-35,-10,-40,-22,-48,-28,-58,-38,-65,-42,-68,-52,-74,-52,-72,-40,-71,-30,-70,-18,-76,-14,-81,-5,-80,1,-78,7],
        [-10,36,-9,43,-1,44,-4,48,1,50,4,52,8,54,9,57,5,59,5,62,12,66,18,70,26,71,33,70,41,67,45,68,60,70,70,73,80,73,100,77,115,74,130,72,140,72,160,70,180,68,180,65,170,60,163,57,156,51,150,59,143,59,141,53,138,47,132,43,129,40,127,35,121,40,122,32,120,25,112,21,108,21,106,17,109,12,105,9,100,13,100,7,103,1,98,8,98,16,94,17,92,22,88,22,80,15,78,8,73,16,72,21,67,24,57,25,56,27,50,30,48,29,51,24,56,26,59,23,55,17,44,12,42,16,35,28,34,31,36,36,27,36,26,40,23,40,22,37,19,40,14,45,12,44,16,40,16,38,12,38,10,44,3,43,0,39,-6,36],
        [-17,21,-13,28,-6,36,10,37,11,33,20,31,32,31,35,28,43,12,51,12,51,2,41,-2,40,-11,35,-23,33,-27,26,-34,19,-35,14,-22,12,-6,9,-1,9,4,4,6,-8,4,-13,8,-17,14],
        [44,-25,49,-25,50,-15,49,-12,45,-16],
        [114,-22,114,-34,118,-35,124,-34,131,-31,138,-35,141,-38,147,-38,150,-37,153,-28,153,-25,146,-19,145,-15,142,-11,141,-17,136,-12,130,-12,126,-14,122,-17],
        [95,5,98,4,106,-6,104,-6], [109,1,117,7,119,1,116,-4,110,-3], [105,-6,114,-7,114,-8,106,-7], [131,-1,141,-3,150,-10,143,-9,138,-8],
        [130,31,135,34,140,36,142,40,141,45,145,44,140,41,138,37,133,34,130,33], [120,18,122,18,126,7,122,7],
        [-5,50,1,51,2,53,-2,56,-3,59,-6,58,-5,55,-3,54,-5,52], [-10,52,-6,52,-6,55,-8,55],
        [172,-35,178,-38,174,-41,167,-46,172,-41], [-24,64,-14,64,-14,66,-22,66], [-85,22,-74,20,-77,21]
    ];
    function imPolygon(x, y, p) {
        var drin = false;
        for (var i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
            var xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
            if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) drin = !drin;
        }
        return drin;
    }
    function istLand(b, l) {
        if (b < -66) return true;
        for (var i = 0; i < LAND.length; i++) if (imPolygon(l, b, LAND[i])) return true;
        return false;
    }

    var VS = [
        'attribute vec3 p; attribute float g; attribute float t;',
        'uniform mat4 m; uniform mat4 pj; uniform float pr; uniform float bis;',
        'varying float vf; varying float vt; varying float vh;',
        'void main(){',
        '  vec4 w = m * vec4(p, 1.0);',
        '  vf = w.z; vt = t; vh = step(t, bis);',
        '  gl_Position = pj * vec4(w.xy, w.z - 3.85, 1.0);',
        '  gl_PointSize = g * pr * (1.15 + 0.35 * w.z);',
        '}'
    ].join('\n');
    var FS = [
        'precision mediump float;',
        'varying float vf; varying float vt; varying float vh;',
        'uniform vec3 farbe; uniform float art;',
        'void main(){',
        '  vec2 d = gl_PointCoord - 0.5; float r = length(d);',
        '  if (r > 0.5) discard;',
        '  float a = smoothstep(0.5, 0.36, r);',
        '  float vorne = smoothstep(-0.25, 0.35, vf);',
        '  vec3 c = farbe;',
        '  if (art < 0.5) { c = mix(vec3(0.52, 0.70, 0.70), farbe, vt); a *= mix(0.02, 0.95, vorne) * mix(0.42, 1.0, vt); }',
        '  else if (art < 1.5) { if (vh < 0.5) discard; a *= mix(0.15, 1.0, vorne); }',
        '  else { a *= mix(0.25, 1.0, vorne); }',
        '  gl_FragColor = vec4(c, a);',
        '}'
    ].join('\n');

    function shader(gl, typ, quelle) {
        var s = gl.createShader(typ); gl.shaderSource(s, quelle); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
    }
    function perspektive(fov, asp, n, f) {
        var t = 1 / Math.tan(fov / 2);
        return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0];
    }
    function drehung(yaw, pitch) {
        var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
        // erst um y (yaw), dann um x (pitch); Spalten-Matrix für WebGL
        return [cy, sp * sy, -cp * sy, 0, 0, cp, sp, 0, sy, -sp * cy, cp * cy, 0, 0, 0, 0, 1];
    }

    function puffer(gl, daten) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(daten), gl.STATIC_DRAW); return b; }

    function starte(canvas) {
        var gl;
        try { gl = canvas.getContext('webgl', { antialias: true, premultipliedAlpha: false, alpha: true }) || canvas.getContext('experimental-webgl'); } catch (e) { gl = null; }
        if (!gl) return null;
        var prog;
        try {
            prog = gl.createProgram();
            gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VS));
            gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FS));
            gl.linkProgram(prog);
            if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
        } catch (e) { return null; }
        gl.useProgram(prog);
        var A = { p: gl.getAttribLocation(prog, 'p'), g: gl.getAttribLocation(prog, 'g'), t: gl.getAttribLocation(prog, 't') };
        var U = {};
        ['m', 'pj', 'pr', 'bis', 'farbe', 'art'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

        // Punktkugel (Fibonacci), Land dichter und größer
        var pk = [], gk = [], tk = [], N = 9000, gold = Math.PI * (3 - Math.sqrt(5));
        for (var i = 0; i < N; i++) {
            var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = gold * i;
            var x = Math.cos(th) * r, z = Math.sin(th) * r;
            var b = Math.asin(y) / GRAD, l = Math.atan2(x, z) / GRAD;
            var land = istLand(b, l);
            pk.push(x, y, z); gk.push(land ? 3.0 : 1.25); tk.push(land ? 1 : 0);
        }
        var kugelP = puffer(gl, pk), kugelG = puffer(gl, gk), kugelT = puffer(gl, tk);
        var kugelN = N;

        // Orte
        var op = [], og = [], ot = [];
        ORTE.forEach(function (o, k) { var v = kugel(o.b, o.l); op.push(v[0] * 1.004, v[1] * 1.004, v[2] * 1.004); og.push(k === 0 ? 11 : 9); ot.push(0); });
        var ortP = puffer(gl, op), ortG = puffer(gl, og), ortT = puffer(gl, ot);

        // Routen: je Ziel ein Großkreisbogen, angehoben
        var routen = [], S = 160;
        for (var z2 = 1; z2 < ORTE.length; z2++) {
            var a = kugel(ORTE[0].b, ORTE[0].l), e = kugel(ORTE[z2].b, ORTE[z2].l);
            var dot = a[0] * e[0] + a[1] * e[1] + a[2] * e[2], om = Math.acos(Math.max(-1, Math.min(1, dot))), so = Math.sin(om);
            var rp = [], rg = [], rt = [];
            for (var s = 0; s <= S; s++) {
                var t = s / S, k1 = Math.sin((1 - t) * om) / so, k2 = Math.sin(t * om) / so, hub = 1 + 0.22 * Math.sin(Math.PI * t);
                rp.push((a[0] * k1 + e[0] * k2) * hub, (a[1] * k1 + e[1] * k2) * hub, (a[2] * k1 + e[2] * k2) * hub);
                rg.push(3.2); rt.push(t);
            }
            routen.push({ p: puffer(gl, rp), g: puffer(gl, rg), t: puffer(gl, rt), n: S + 1 });
        }

        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
        gl.clearColor(0, 0, 0, 0);

        var zustand = { yaw: 0, pitch: 0, ziel: 0, weg: 0 };
        var pr = 1;
        function groesse() {
            pr = Math.min(window.devicePixelRatio || 1, 2);
            var w = Math.max(1, Math.round(canvas.clientWidth * pr)), h = Math.max(1, Math.round(canvas.clientHeight * pr));
            if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
            gl.viewport(0, 0, w, h);
            return w / h;
        }
        function binde(pb, gb, tb) {
            gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.enableVertexAttribArray(A.p); gl.vertexAttribPointer(A.p, 3, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ARRAY_BUFFER, gb); gl.enableVertexAttribArray(A.g); gl.vertexAttribPointer(A.g, 1, gl.FLOAT, false, 0, 0);
            gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.enableVertexAttribArray(A.t); gl.vertexAttribPointer(A.t, 1, gl.FLOAT, false, 0, 0);
        }
        function zeichne() {
            var asp = groesse();
            gl.clear(gl.COLOR_BUFFER_BIT);
            var fov = asp < 1 ? 42 * GRAD / Math.min(1, asp * 1.25) : 42 * GRAD;
            gl.uniformMatrix4fv(U.pj, false, perspektive(fov, asp, 0.1, 20));
            gl.uniformMatrix4fv(U.m, false, drehung(zustand.yaw, zustand.pitch));
            gl.uniform1f(U.pr, pr);
            // Kugel: Meer zuerst blass, Land kräftig (über art 0 mit Größe)
            binde(kugelP, kugelG, kugelT);
            gl.uniform1f(U.art, 0); gl.uniform1f(U.bis, 2); gl.uniform3f(U.farbe, 0.055, 0.25, 0.27);
            gl.drawArrays(gl.POINTS, 0, kugelN);
            // Route zum aktuellen Ziel, bis zum Fortschritt
            if (zustand.ziel > 0) {
                var ro = routen[zustand.ziel - 1];
                binde(ro.p, ro.g, ro.t);
                gl.uniform1f(U.art, 1); gl.uniform1f(U.bis, zustand.weg); gl.uniform3f(U.farbe, 0.10, 0.62, 0.62);
                gl.drawArrays(gl.POINTS, 0, ro.n);
            }
            // Orte
            binde(ortP, ortG, ortT);
            gl.uniform1f(U.art, 2); gl.uniform1f(U.bis, 2); gl.uniform3f(U.farbe, 0.72, 0.53, 0.25);
            gl.drawArrays(gl.POINTS, 0, ORTE.length);
        }
        // Blickrichtung, damit ein Ort vorne liegt
        function blickAuf(b, l) { return { yaw: -l * GRAD, pitch: b * GRAD * 0.85 }; }
        window.addEventListener('resize', zeichne);
        return {
            ORTE: ORTE,
            blickAuf: blickAuf,
            setze: function (z) { for (var k in z) zustand[k] = z[k]; zeichne(); },
            zustand: zustand
        };
    }

    window.Globus = { starte: starte, ORTE: ORTE };
})();
