$(document).ready(function () {
           
            cargarPedidos();



        });
        
        function cargarPedidos() {
            $.ajax({
                url: '/pedidos/consulta', // URL del endpoint
                type: 'POST', // Método HTTP
                contentType: 'application/json', // Tipo de contenido
                success: function (response) {
                    // Maneja la respuesta del servidor
                    /*
                    
                    */
                   var html = "";
                   $(response.pedido).each(function(index, pedido) {
                        html += `<div class="col-md-12 order-details">
                        <div class="section-title-pedidos row text-center" style="padding-top:20px;">
                            <div class="col-md-4 col-xs-4">
                                <h5 class="title">Producto realizado:</h5>
                            </div>
                            <div class="col-md-4 col-xs-4">
                                <h5 class="title">Total:</h5>
                            </div>
                            <div class="col-md-4 col-xs-4">
                                <h5 class="title">Enviar a:</h5>
                            </div>
                        </div>
                        <div class="section-title-pedidos row text-center">
                            <div class="col-md-4 col-xs-4">
                                <h5 class="title"> ${pedido.monto_total}</h5>
                            </div>
                            <div class="col-md-4 col-xs-4">
                                <h5 class="title"> ${pedido.fecha_creacion}</h5>
                            </div>
                            <div class="col-md-4 col-xs-4">
                                <h5 class="title"> ${pedido.nombre_direccion}</h5>
                            </div>
                        </div>
                        <hr>`;
                        $(response.pedidoProductos).each(function(index, pedido2) {
                            if (pedido.id_pedido == pedido2.id_pedido) {
                                
                                html += `
                                        <div class="section-title-pedidos row text-center">
                                            <div class="col-md-4 col-xs-4">
                                                <img width=50px src="/images/productos/${pedido2.imagen}" alt="">
                                            </div>
                                            <div class="col-md-4 col-xs-4">
                                                <h5 class="title"> ${pedido2.nombre}</h5>
                                            </div>
                                            <div class="col-md-4 col-xs-4">
                                                <h5 class="title"> ${pedido2.precio_unitario}</h5>
                                            </div>`;
                                        
                                        html += `</div>`;
                            }
                        });
                        html += `</div>`;
                   });
                   $("#dvPedidos").html(html);
                    console.log(response);
                },
                error: function (xhr, status, error) {
                    // Maneja errores
                    console.error('Error al cargar categorías:', error);
                }
            });
        }

