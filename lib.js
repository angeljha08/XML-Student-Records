// Reads the XML text (data.js) with the DOM parser and shares helper functions.
var xmlDoc = new DOMParser().parseFromString(xmlText, "application/xml");

function getText(node, tag) {
  return node.getElementsByTagName(tag)[0].textContent;
}

var students = [];
var nodes = xmlDoc.getElementsByTagName("student");
for (var i = 0; i < nodes.length; i++) {
  var n = nodes[i];
  var subs = n.getElementsByTagName("subject");
  var subjects = [];
  for (var j = 0; j < subs.length; j++) {
    var m = subs[j].getElementsByTagName("marks")[0];
    var a = subs[j].getElementsByTagName("attendance")[0];
    subjects.push({
      code: subs[j].getAttribute("code"),
      name: subs[j].getAttribute("name"),
      marks: Number(m.textContent),
      max: Number(m.getAttribute("max")),
      attended: Number(a.getAttribute("attended")),
      total: Number(a.getAttribute("total"))
    });
  }
  students.push({
    id: n.getAttribute("id"),
    name: getText(n, "name"),
    programme: getText(n, "programme"),
    year: Number(getText(n, "year")),
    semester: Number(getText(n, "semester")),
    email: getText(n, "email"),
    phone: getText(n, "phone"),
    city: getText(n, "city"),
    subjects: subjects
  });
}

function grade(p) {
  if (p >= 90) { return "A+"; }
  else if (p >= 80) { return "A"; }
  else if (p >= 70) { return "B+"; }
  else if (p >= 60) { return "B"; }
  else if (p >= 50) { return "C"; }
  return "F";
}

function percent(a, b) {
  return Math.round(a * 1000 / b) / 10;
}

function totals(s) {
  var t = { m: 0, mx: 0, at: 0, t: 0 };
  s.subjects.forEach(function (x) {
    t.m += x.marks; t.mx += x.max; t.at += x.attended; t.t += x.total;
  });
  t.mp = percent(t.m, t.mx);
  t.ap = percent(t.at, t.t);
  return t;
}

// The selected student is passed between pages in the URL, e.g. student.html?id=S1002
function selectedId() {
  var q = location.search;
  if (q.indexOf("id=") !== -1) { return q.split("id=")[1]; }
  return students[0].id;
}

function selectedStudent() {
  var found = students.filter(function (s) { return s.id === selectedId(); });
  return found.length > 0 ? found[0] : students[0];
}

// Fills the "choose a student" drop-down and reloads the page when it changes
function setupPicker(boxId, page) {
  var html = '<label for="studentSelect">Choose a student: </label><select id="studentSelect">';
  students.forEach(function (s) {
    var sel = (s.id === selectedStudent().id) ? " selected" : "";
    html += '<option value="' + s.id + '"' + sel + '>' + s.id + " - " + s.name + "</option>";
  });
  html += "</select>";
  document.getElementById(boxId).innerHTML = html;
  document.getElementById("studentSelect").addEventListener("change", function () {
    location.href = page + "?id=" + this.value;
  });
}

function buildShell(active) {
  var id = selectedStudent().id;
  var links = [
    ["index.html", "Home"], ["students.html", "Student List"],
    ["student.html?id=" + id, "Student Detail"], ["marks.html?id=" + id, "Marks"],
    ["attendance.html?id=" + id, "Attendance"], ["structure.html", "Record Structure"],
    ["rules.html", "Validation Rules"]
  ];
  var nav = '<a class="brand" href="index.html">Student Records Home</a><nav>';
  links.forEach(function (l) {
    var cls = (l[0].split("?")[0] === active) ? ' class="on"' : "";
    nav += '<a href="' + l[0] + '"' + cls + ">" + l[1] + "</a>";
  });
  document.getElementById("top").innerHTML = nav + "</nav>";
  document.getElementById("foot").innerHTML =
    '<p><a href="index.html">Back to Student Records Home</a></p>' +
    "<p>All student details shown on this website are illustrative sample data and do not describe real people.</p>";
}
