<p>Five steps to go from a system name to a build plan.</p>
<ol class="etapes">
  <li>
    <strong>Search for your system</strong>
    <p>Type its name on the home page. The tool gets its planets from Spansh.</p>
  </li>
  <li>
    <strong>Say what already exists</strong>
    <p>If Spansh knows of any structures, check their type and select the primary port, which is the first station in the system. If the system is empty, choose the primary port type at the top of the Plan tab.</p>
  </li>
  <li>
    <strong>Check the slots</strong>
    <p>In the Planets tab, compare the numbers with the in-game system map and correct them. This is the most important step: Spansh doesn’t know the slots, and one wrong number throws off the whole plan.</p>
  </li>
  <li>
    <strong>Run the calculation</strong>
    <p>In the Optimise tab, choose your priorities and the economy you want, then click “Calculate”. A large system can take about a minute.</p>
  </li>
  <li>
    <strong>Follow the plan</strong>
    <p>Click “Replace my plan”. The Plan tab gives the build order. Change each structure from “Planned” to “Built” as you go.</p>
  </li>
</ol>
<p><a class="btn" href="<?= e(url()) ?>">Open the tool</a></p>
<h2>Understanding T2 and T3 points</h2>
<ul>
  <li>A T1 structure costs no points and gives T2 points.</li>
  <li>A T2 structure costs T2 points and gives T3 points.</li>
  <li>A T3 structure costs T3 points.</li>
</ul>
<p>T2 and T3 ports cost more and more. They are counted together, without the primary port:</p>
<div class="scroll">
  <table>
    <tr><th>Port number</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>
    <tr><td>If it is T2 (T2 points)</td><td>3</td><td>3</td><td>5</td><td>7</td><td>9</td></tr>
    <tr><td>If it is T3 (T3 points)</td><td>6</td><td>6</td><td>12</td><td>18</td><td>24</td></tr>
  </table>
</div>
<h2>Strong links and weak links</h2>
<p>Structures on a planet mainly boost the largest port on that planet: these are strong links. They help ports elsewhere in the system a little: these are weak links. That is why the tool avoids putting two large ports on the same planet.</p>
<h2>Finding your systems again</h2>
<p>Everything is saved automatically in your browser. With an account, you can open your systems on all your devices. You can also export them to a file from “My systems”.</p>
