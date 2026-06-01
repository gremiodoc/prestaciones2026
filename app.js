
async function procesarArchivo() {

    const fileInput = document.getElementById("fileInput");
    const file = fileInput.files[0];

    if (!file) {
        alert("Por favor selecciona un archivo.");
        return;
    }

    document.getElementById("loading").innerText = "Analizando recibo...";

    const { data: { text } } = await Tesseract.recognize(
        file,
        'spa',
        {
            logger: m => console.log(m)
        }
    );

    console.log(text);

    const resultado = analizarTexto(text);

    document.getElementById("loading").innerText = "";

    mostrarResultado(resultado, text);
}

function analizarTexto(text) {

    function extraerValor(label) {
        const regex = new RegExp(label + "\\s+(\\d+\\.?\\d*)", "i");
        const match = text.match(regex);
        return match ? parseFloat(match[1]) : 0;
    }

    const sueldo = extraerValor("SUELDO BASICO DOCENTES");
    const primaGeo = extraerValor("PRIMA GEOGRAFICA");
    const primaAnt = extraerValor("PRIMA ANTIGUEDAD");
    const primaEjercicio = extraerValor("PRIMA ASP");
    const primaAsist = extraerValor("PRIMA ASISTENCIAL");
    const primaHijo = extraerValor("PRIMA POR HIJO");

    const ipasme = extraerValor("IPASME");
    const ahorro = extraerValor("VIVIENDA");
    const regimen = extraerValor("REGIMEN");
    const sso = extraerValor("SEGURO SOCIAL");

    const totalAsignaciones =
        sueldo +
        primaGeo +
        primaAnt +
        primaEjercicio +
        primaAsist +
        primaHijo;

    const totalDeducciones =
        ipasme +
        ahorro +
        regimen +
        sso;

    const neto = totalAsignaciones - totalDeducciones;

    const salarioMensual = sueldo * 2;
    const salarioDiario = salarioMensual / 30;

    const salarioIntegral = totalAsignaciones * 2 / 30;

    const añosServicio = 23;

    const prestaciones = añosServicio * 30 * salarioIntegral;

    return {
        sueldo,
        totalAsignaciones,
        totalDeducciones,
        neto,
        salarioDiario,
        salarioIntegral,
        prestaciones
    };
}

function mostrarResultado(data, textoOCR) {

    const html = `
        <h2>Resultado del Análisis</h2>

        <table>
            <tr>
                <th>Concepto</th>
                <th>Monto</th>
            </tr>

            <tr>
                <td>Sueldo Base</td>
                <td>Bs. ${data.sueldo.toFixed(2)}</td>
            </tr>

            <tr>
                <td>Total Asignaciones</td>
                <td>Bs. ${data.totalAsignaciones.toFixed(2)}</td>
            </tr>

            <tr>
                <td>Total Deducciones</td>
                <td>Bs. ${data.totalDeducciones.toFixed(2)}</td>
            </tr>

            <tr>
                <td>Neto a Pagar</td>
                <td>Bs. ${data.neto.toFixed(2)}</td>
            </tr>

            <tr>
                <td>Salario Diario</td>
                <td>Bs. ${data.salarioDiario.toFixed(2)}</td>
            </tr>

            <tr>
                <td>Salario Integral</td>
                <td>Bs. ${data.salarioIntegral.toFixed(2)}</td>
            </tr>

            <tr>
                <td>Prestaciones Estimadas</td>
                <td>Bs. ${data.prestaciones.toFixed(2)}</td>
            </tr>
        </table>

        <h3>Texto Detectado (OCR)</h3>
        <pre>${textoOCR}</pre>
    `;

    document.getElementById("resultado").innerHTML = html;
}
