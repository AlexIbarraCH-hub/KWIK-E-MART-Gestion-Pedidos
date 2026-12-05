/* =========================================================
   HITO 3: LISTADO, EDICIÓN Y ELIMINACIÓN DE PEDIDOS (pedidos-ingresados.html)
   ========================================================= */
let selectedOrderId = null;

function toggleSelectOrder(id) {
  selectedOrderId = selectedOrderId === id ? null : id;
  renderOrdersTable();
}

function renderOrdersTable() {
  const orders = getOrders();
  const tbody = document.getElementById('tb-orders');
  const btnDelete = document.getElementById('btn-delete-order');
  const btnEdit = document.getElementById('btn-edit-order');

  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-table-msg">No hay pedidos ingresados todavía. Crea uno desde la sección Pedidos.</td></tr>';
    btnDelete.disabled = true;
    btnEdit.disabled = true;
    btnDelete.title = '';
    btnEdit.title = '';
    return;
  }

  let html = '';
  let selectedOrder = null;

  for (let i = 0; i < orders.length; i++) {
    const o = orders[i];
    const isChecked = selectedOrderId === o.id;
    if (isChecked) {
      selectedOrder = o;
    }
    html += '<tr class="' + (isChecked ? 'selected-row' : '') + '">' +
      '<td class="col-check"><input type="checkbox" ' + (isChecked ? 'checked' : '') + ' onchange="toggleSelectOrder(' + o.id + ')"></td>' +
      '<td>' + o.id + '</td>' +
      '<td>' + o.nombre + '</td>' +
      '<td>' + o.correo + '</td>' +
      '<td>' + o.telefono + '</td>' +
      '<td>' + formatCLP(calcOrderTotal(o.items)) + '</td>' +
    '</tr>';
  }
  tbody.innerHTML = html;

  const isProcessed = selectedOrder !== null && isOrderProcessed(selectedOrder);
  const disableActions = selectedOrder === null || isProcessed;

  btnDelete.disabled = disableActions;
  btnEdit.disabled = disableActions;

  if (isProcessed) {
    const lockMsg = 'No se puede modificar ni eliminar un pedido que ya fue procesado por el administrador.';
    btnDelete.title = lockMsg;
    btnEdit.title = lockMsg;
  } else {
    btnDelete.title = '';
    btnEdit.title = '';
  }
}

document.addEventListener('DOMContentLoaded', function() {
  localStorage.removeItem(STORAGE_KEYS.EDIT_ORDER_ID);
  renderOrdersTable();

  document.getElementById('btn-edit-order').addEventListener('click', function() {
    if (selectedOrderId === null) return;
    const orders = getOrders();
    const target = orders.find(function(o) { return o.id === selectedOrderId; });
       if (!target || isOrderProcessed(target)) {
      return openActionModal('Acción no permitida', 'Este pedido ya fue procesado por el administrador y no puede editarse.', false, [        { text: 'Entendido', cls: 'btn-secondary', onClick: closeActionModal }
      ]);
    }
    localStorage.setItem(STORAGE_KEYS.EDIT_ORDER_ID, String(selectedOrderId));
    window.location.href = 'pedidos.html';
  });

  document.getElementById('btn-delete-order').addEventListener('click', function() {
    if (selectedOrderId === null) return;
    const idToDelete = selectedOrderId;
    const orders = getOrders();
    const target = orders.find(function(o) { return o.id === idToDelete; });
    if (!target || isOrderProcessed(target)) {
      return openActionModal('Acción no permitida', 'Este pedido ya fue procesado por el administrador y no puede eliminarse.', false, [        { text: 'Entendido', cls: 'btn-secondary', onClick: closeActionModal }
      ]);
    }
    openActionModal('¿Eliminar pedido?', 'El pedido N° ' + idToDelete + ' se eliminará de forma permanente.', true, [
      { text: 'Cancelar', cls: 'btn-outline', onClick: closeActionModal },
      { text: 'Eliminar', cls: 'btn-danger', onClick: function() {
        const currentOrders = getOrders();
        const remaining = [];
        for (let i = 0; i < currentOrders.length; i++) {
          if (currentOrders[i].id !== idToDelete) {
            remaining.push(currentOrders[i]);
          }
        }
        saveOrders(remaining);
        selectedOrderId = null;
        closeActionModal();
        renderOrdersTable();
      }}
    ]);
  });
});
