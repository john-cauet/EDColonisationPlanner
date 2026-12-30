<p>Cinco pasos para pasar del nombre de un sistema a un plan de construcción.</p>
<ol class="etapes">
  <li>
    <strong>Busca tu sistema</strong>
    <p>Escribe su nombre en la página de inicio. La herramienta obtiene sus planetas de Spansh.</p>
  </li>
  <li>
    <strong>Indica lo que ya existe</strong>
    <p>Si Spansh conoce alguna estructura, revisa su tipo y marca el puerto principal: es la primera estación del sistema. Si el sistema está vacío, elige el tipo del puerto principal arriba en la pestaña Plan.</p>
  </li>
  <li>
    <strong>Revisa los espacios</strong>
    <p>En la pestaña Planetas, compara los números con el mapa del sistema en el juego y corrígelos. Es el paso más importante: Spansh no conoce los espacios, y un número incorrecto estropea todo el plan.</p>
  </li>
  <li>
    <strong>Lanza el cálculo</strong>
    <p>En la pestaña Optimizar, elige tus prioridades y la economía que quieres, y pulsa «Calcular». Un sistema grande puede tardar alrededor de un minuto.</p>
  </li>
  <li>
    <strong>Sigue el plan</strong>
    <p>Pulsa «Reemplazar mi plan». La pestaña Plan da el orden de construcción. Cambia cada estructura de «Previsto» a «Construido» a medida que avanzas.</p>
  </li>
</ol>
<p><a class="btn" href="<?= e(url()) ?>">Abrir la herramienta</a></p>
<h2>Entender los puntos T2 y T3</h2>
<ul>
  <li>Una estructura T1 no cuesta puntos y da puntos T2.</li>
  <li>Una estructura T2 cuesta puntos T2 y da puntos T3.</li>
  <li>Una estructura T3 cuesta puntos T3.</li>
</ul>
<p>Los puertos T2 y T3 cuestan cada vez más. Se cuentan juntos, sin el puerto principal:</p>
<div class="scroll">
  <table>
    <tr><th>Puerto número</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>
    <tr><td>Si es T2 (puntos T2)</td><td>3</td><td>3</td><td>5</td><td>7</td><td>9</td></tr>
    <tr><td>Si es T3 (puntos T3)</td><td>6</td><td>6</td><td>12</td><td>18</td><td>24</td></tr>
  </table>
</div>
<h2>Enlaces fuertes y débiles</h2>
<p>Las estructuras de un planeta refuerzan sobre todo el puerto más grande de ese planeta: son los enlaces fuertes. Ayudan un poco a los puertos del resto del sistema: son los enlaces débiles. Por eso la herramienta evita dos puertos grandes en el mismo planeta.</p>
<h2>Recuperar tus sistemas</h2>
<p>Todo se guarda automáticamente en tu navegador. Con una cuenta, tienes tus sistemas en todos tus dispositivos. También puedes exportarlos a un archivo desde «Mis sistemas».</p>
