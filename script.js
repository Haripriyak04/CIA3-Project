/* script.js — client-side CRUD using localStorage and header improvements */
(function(){
  // helpers
  const ls = {
    get(key){ return JSON.parse(localStorage.getItem(key) || '[]'); },
    set(key, val){ localStorage.setItem(key, JSON.stringify(val)); },
    clear(key){ localStorage.removeItem(key); }
  };

  // small id generator
  function genId(arr){ return arr.length? Math.max(...arr.map(x=>x.id)) + 1 : 1; }

  // common DOM utils
  function $(id){ return document.getElementById(id); }
  function createActionCell(deleteHandler, editHandler){
    const td = document.createElement('td');
    td.className = 'actions';
    const del = document.createElement('button'); del.textContent = 'Delete'; del.onclick = deleteHandler; del.style.background='#dc3545'; del.style.color='white';
    const edit = document.createElement('button'); edit.textContent = 'Edit'; edit.onclick = editHandler; edit.style.background='#007bff'; edit.style.color='white';
    td.appendChild(edit); td.appendChild(del);
    return td;
  }

  // highlight current page in nav
  function highlightNav() {
    const path = location.pathname.split('/').pop().toLowerCase();
    document.querySelectorAll('nav a').forEach(a => {
      if(a.getAttribute('href') === path) a.classList.add('active');
      else a.classList.remove('active');
    });
  }

  // homepage welcome alert
  function welcomeHome() {
    const path = location.pathname.split('/').pop().toLowerCase();
    if(path === 'index.html') {
      alert("Welcome to the Hospital Management System!");
    }
  }

  // Patients page
  function patientsPage(){
    const form = $('patientForm');
    const tableBody = document.querySelector('#patientTable tbody');

    function render(){
      tableBody.innerHTML = '';
      const patients = ls.get('patients');
      patients.forEach((p, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${p.id}</td><td>${p.name}</td><td>${p.age}</td><td>${p.gender}</td><td>${p.phone}</td><td>${p.email}</td>`;
        const actionCell = createActionCell(() => {
          if(!confirm('Delete this patient?')) return;
          const arr = ls.get('patients').filter(x=>x.id!==p.id); ls.set('patients',arr); populatePatientSelects(); render();
        }, () => {
          // edit: populate form
          $('p_name').value = p.name; $('p_age').value = p.age; $('p_gender').value = p.gender; $('p_phone').value = p.phone; $('p_email').value = p.email;
          // change button behavior
          const addBtn = form.querySelector('button[type="submit"]');
          addBtn.textContent = 'Save Changes';
          addBtn.onclick = function(ev){
            ev.preventDefault();
            if(!form.checkValidity()) { form.reportValidity(); return; }
            const arr = ls.get('patients').map(x => x.id===p.id ? { ...x, name:$('p_name').value.trim(), age: +$('p_age').value, gender:$('p_gender').value, phone:$('p_phone').value.trim(), email:$('p_email').value.trim() } : x);
            ls.set('patients', arr);
            addBtn.textContent = 'Add Patient';
            addBtn.onclick = null;
            form.reset();
            populatePatientSelects();
            render();
          };
        });
        tr.appendChild(actionCell);
        tableBody.appendChild(tr);
      });
    }

    form.onsubmit = function(ev){
      ev.preventDefault();
      if(!form.checkValidity()) { form.reportValidity(); return; }
      const patients = ls.get('patients');
      const patient = {
        id: genId(patients),
        name: $('p_name').value.trim(),
        age: Number($('p_age').value),
        gender: $('p_gender').value,
        phone: $('p_phone').value.trim(),
        email: $('p_email').value.trim()
      };
      patients.push(patient); ls.set('patients', patients);
      form.reset(); populatePatientSelects(); render();
    };

    $('clearPatients').onclick = function(){ if(confirm('Remove ALL patients?')){ ls.clear('patients'); populatePatientSelects(); render(); } };

    render();
  }

  // Doctors page
  function doctorsPage(){
    const form = $('doctorForm');
    const tableBody = document.querySelector('#doctorTable tbody');

    function render(){
      tableBody.innerHTML = '';
      const doctors = ls.get('doctors');
      doctors.forEach(d => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${d.id}</td><td>${d.name}</td><td>${d.specialization}</td><td>${d.phone}</td><td>${d.email}</td>`;
        const actionCell = createActionCell(() => {
          if(!confirm('Delete this doctor?')) return;
          const arr = ls.get('doctors').filter(x=>x.id!==d.id); ls.set('doctors',arr); populateDoctorSelects(); render();
        }, () => {
          // edit
          $('d_name').value = d.name; $('d_spec').value = d.specialization; $('d_phone').value = d.phone; $('d_email').value = d.email;
          const addBtn = form.querySelector('button[type="submit"]');
          addBtn.textContent = 'Save Changes';
          addBtn.onclick = function(ev){
            ev.preventDefault();
            if(!form.checkValidity()) { form.reportValidity(); return; }
            const arr = ls.get('doctors').map(x => x.id===d.id ? { ...x, name:$('d_name').value.trim(), specialization:$('d_spec').value.trim(), phone:$('d_phone').value.trim(), email:$('d_email').value.trim() } : x);
            ls.set('doctors', arr);
            addBtn.textContent = 'Add Doctor';
            addBtn.onclick = null;
            form.reset();
            populateDoctorSelects();
            render();
          };
        });
        tr.appendChild(actionCell);
        tableBody.appendChild(tr);
      });
    }

    form.onsubmit = function(ev){
      ev.preventDefault();
      if(!form.checkValidity()) { form.reportValidity(); return; }
      const doctors = ls.get('doctors');
      const doc = { id: genId(doctors), name: $('d_name').value.trim(), specialization: $('d_spec').value.trim(), phone:$('d_phone').value.trim(), email:$('d_email').value.trim() };
      doctors.push(doc); ls.set('doctors', doc); populateDoctorSelects(); render();
    };

    $('clearDoctors').onclick = function(){ if(confirm('Remove ALL doctors?')){ ls.clear('doctors'); populateDoctorSelects(); render(); } };

    render();
  }

  // Appointments page
  function appointmentsPage(){
    const form = $('appointmentForm');
    const tableBody = document.querySelector('#appointmentTable tbody');

    function render(){
      tableBody.innerHTML = '';
      const appointments = ls.get('appointments');
      const patients = ls.get('patients');
      const doctors = ls.get('doctors');
      appointments.forEach(a => {
        const patient = patients.find(p=>p.id===a.patientId);
        const doctor = doctors.find(d=>d.id===a.doctorId);
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${a.id}</td><td>${patient?patient.name:'(deleted)'}</td><td>${doctor?doctor.name:'(deleted)'}</td><td>${a.date}</td><td>${a.time}</td>`;
        const actionCell = createActionCell(() => {
          if(!confirm('Delete this appointment?')) return;
          const arr = ls.get('appointments').filter(x=>x.id!==a.id); ls.set('appointments',arr); render();
        }, () => {
          // edit
          $('a_patient').value = a.patientId; $('a_doctor').value = a.doctorId; $('a_date').value = a.date; $('a_time').value = a.time;
          const addBtn = form.querySelector('button[type="submit"]');
          addBtn.textContent = 'Save Changes';
          addBtn.onclick = function(ev){
            ev.preventDefault();
            if(!form.checkValidity()) { form.reportValidity(); return; }
            const arr = ls.get('appointments').map(x=> x.id===a.id ? { ...x, patientId: Number($('a_patient').value), doctorId: Number($('a_doctor').value), date:$('a_date').value, time:$('a_time').value } : x);
            ls.set('appointments', arr);
            addBtn.textContent = 'Schedule';
            addBtn.onclick = null;
            form.reset();
            render();
          };
        });
        tr.appendChild(actionCell);
        tableBody.appendChild(tr);
      });
    }

    form.onsubmit = function(ev){
      ev.preventDefault();
      if(!form.checkValidity()) { form.reportValidity(); return; }
      const dt = new Date($('a_date').value + ' ' + $('a_time').value);
      if(dt < new Date()) { alert('Cannot schedule appointment in the past'); return; }

      const appointments = ls.get('appointments');
      const appointment = {
        id: genId(appointments),
        patientId: Number($('a_patient').value),
        doctorId: Number($('a_doctor').value),
        date: $('a_date').value,
        time: $('a_time').value
      };
      appointments.push(appointment); ls.set('appointments', appointments);
      form.reset(); render();
    };

    $('clearAppointments').onclick = function(){ if(confirm('Remove ALL appointments?')){ ls.clear('appointments'); render(); } };

    render();
  }

  // populate select lists for appointments
  function populatePatientSelects(){
    const sel = $('a_patient');
    if(!sel) return;
    sel.innerHTML = '<option value="">-- Select Patient --</option>';
    ls.get('patients').forEach(p => {
      const o = document.createElement('option'); o.value = p.id; o.textContent = p.name; sel.appendChild(o);
    });
  }
  function populateDoctorSelects(){
    const sel = $('a_doctor');
    if(!sel) return;
    sel.innerHTML = '<option value="">-- Select Doctor --</option>';
    ls.get('doctors').forEach(d => {
      const o = document.createElement('option'); o.value = d.id; o.textContent = d.name; sel.appendChild(o);
    });
  }

  // detect page and run
  document.addEventListener('DOMContentLoaded', function(){
    highlightNav();
    welcomeHome();

    const path = location.pathname.split('/').pop().toLowerCase();
    if(path === 'patients.html') patientsPage();
    if(path === 'doctors.html') doctorsPage();
    if(path === 'appointments.html') { populatePatientSelects(); populateDoctorSelects(); appointmentsPage(); }
  });

})();
