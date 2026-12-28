/* Ertragsrechner der Musterseite „Tagbogen Solartechnik“.
   Überschlag mit Musterwerten, kein Angebot. Läuft im Browser (window.TagbogenRechner)
   und in Node (module.exports), damit sich die Rechnung prüfen lässt. */
(function (global) {
    'use strict';

    var ANNAHMEN = {
        modulFlaeche: 1.95,      // m² je Modul
        modulLeistung: 0.44,     // kWp je Modul
        ertragJeKwp: 1000,       // kWh im Jahr je kWp bei Südausrichtung
        strompreis: 0.34,        // € je kWh aus dem Netz
        einspeisung: 0.08,       // € je eingespeister kWh
        preisJeKwp: 1250,        // € je kWp Anlage
        preisFix: 2400,          // € für Gerüst, Zählerschrank, Anmeldung
        preisSpeicher: 5900      // € für den Speicher
    };

    function berechne(e) {
        var module = Math.floor(e.flaeche / ANNAHMEN.modulFlaeche);
        var kwp = Math.round(module * ANNAHMEN.modulLeistung * 100) / 100;
        var ertrag = kwp * ANNAHMEN.ertragJeKwp * e.faktor;
        var r = ertrag / e.verbrauch;
        // Faustformel: Je größer die Anlage im Verhältnis zum Verbrauch, desto kleiner der Anteil, den man selbst nutzt
        var quote = Math.min(0.95, (e.speicher ? 0.62 : 0.32) / Math.pow(r, 0.6));
        var autarkie = Math.min(e.speicher ? 0.8 : 0.55, quote * r);
        var eigen = Math.min(ertrag, autarkie * e.verbrauch);
        var einspeisung = ertrag - eigen;
        var ersparnis = eigen * ANNAHMEN.strompreis + einspeisung * ANNAHMEN.einspeisung;
        var preis = kwp * ANNAHMEN.preisJeKwp + ANNAHMEN.preisFix + (e.speicher ? ANNAHMEN.preisSpeicher : 0);
        return {
            module: module, kwp: kwp, ertrag: ertrag, eigen: eigen, einspeisung: einspeisung,
            autarkie: autarkie, ersparnis: ersparnis, preis: preis,
            jahre: ersparnis > 0 ? preis / ersparnis : 0
        };
    }

    var api = { berechne: berechne, ANNAHMEN: ANNAHMEN };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else global.TagbogenRechner = api;
})(typeof window !== 'undefined' ? window : this);
