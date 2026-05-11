const sistemaPuntos = { 1: 25, 2: 18, 3: 15, 4: 12, 5: 10, 6: 8, 7: 6, 8: 4, 9: 2, 10: 1 };

const calcularCampeonato = () => {
    let ranking = pilotos_db.map(p => ({
        ...p, 
        puntosTotales: 0, 
        puntosUltimaCarrera: 0, 
        mejorTiempoGral: Infinity,
        circuitoRécord: "-"
    }));

    carreras_db.forEach((carrera, index) => {
        let esUltimaCarrera = (index === carreras_db.length - 1);

        carrera.resultados.forEach(resultado => {
            let piloto = ranking.find(p => p.id === resultado.id);
            if (!piloto) return;

            let puntosGanados = 0;
            if (typeof resultado.pos === 'number' && resultado.pos <= 10) {
                puntosGanados = sistemaPuntos[resultado.pos] || 0;
            }
            
            piloto.puntosTotales += puntosGanados;

            if (esUltimaCarrera) {
                piloto.puntosUltimaCarrera = puntosGanados;
            }

            let tiempoNum = parseFloat(resultado.tiempo);
            if (!isNaN(tiempoNum) && tiempoNum < piloto.mejorTiempoGral) {
                piloto.mejorTiempoGral = tiempoNum;
                piloto.circuitoRécord = carrera.pista;
            }
        });
    });

    ranking.sort((a, b) => {
        if (b.puntosTotales !== a.puntosTotales) return b.puntosTotales - a.puntosTotales;
        return a.mejorTiempoGral - b.mejorTiempoGral;
    });

    const cuerpo = document.getElementById('cuerpo-tabla');
    cuerpo.innerHTML = "";
    
    ranking.forEach((piloto, index) => {
        let tiempoDisplay = piloto.mejorTiempoGral === Infinity ? "S/T" : piloto.mejorTiempoGral.toFixed(2) + "s";
        
        let posicionDisplay = index + 1;
        if (index === 0) posicionDisplay = "🥇 1";
        else if (index === 1) posicionDisplay = "🥈 2";
        else if (index === 2) posicionDisplay = "🥉 3";

        let ptsUltimaDisplay = piloto.puntosUltimaCarrera > 0 
            ? `<span style="color: #4CAF50; font-weight: bold;">+${piloto.puntosUltimaCarrera}</span>` 
            : `<span style="color: #666;">0</span>`;

        cuerpo.innerHTML += `
            <tr>
                <td style="font-size: 1.2em;"><strong>${posicionDisplay}</strong></td>
                <td><img src="${piloto.foto}" onerror="this.src='https://via.placeholder.com/40'" class="foto-piloto"></td>
                <td><span class="tla">${piloto.id}</span></td>
                <td style="text-align: left; font-weight: 500;">${piloto.nombre}</td>
                <td style="font-size: 1.2em; color: #f1c40f;"><strong>${piloto.puntosTotales}</strong></td>
                <td>${ptsUltimaDisplay}</td>
                <td>${tiempoDisplay}</td>
                <td style="font-size: 0.85em; color: #aaa;">${piloto.circuitoRécord}</td>
            </tr>
        `;
    });

    if (carreras_db.length > 0) {
        document.getElementById('seccion-ultima-carrera').style.display = 'block';
        const ultimaCarrera = carreras_db[carreras_db.length - 1];
        document.getElementById('nombre-ultima-pista').innerText = `${ultimaCarrera.pista} (${ultimaCarrera.fecha})`;
        
        const cuerpoUltima = document.getElementById('cuerpo-ultima-carrera');
        
        let resultadosOrdenados = [...ultimaCarrera.resultados].sort((a, b) => {
            if (isNaN(a.pos)) return 1; 
            if (isNaN(b.pos)) return -1;
            return a.pos - b.pos;
        });

        resultadosOrdenados.forEach(res => {
            let pilotoInfo = pilotos_db.find(p => p.id === res.id);
            let nombrePiloto = pilotoInfo ? pilotoInfo.nombre : res.id;

            cuerpoUltima.innerHTML += `
                <tr>
                    <td><strong>${res.pos}</strong></td>
                    <td>${nombrePiloto} <span class="tla" style="font-size: 0.7em;">${res.id}</span></td>
                    <td>${res.tiempo}</td>
                </tr>
            `;
        });
    }
};

calcularCampeonato();
