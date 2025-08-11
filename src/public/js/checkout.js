$(document).ready(function () {
           
            cargarDirecciones();

            $("#agregarDireccion").click(function(){
                $("#dvDatosDireccion").show();
                $("#noDirecciones").hide();
                $("#dvAgregarDireccion").hide();
            });

            $("#zip-code").on("blur",function(){
                var zipCode = $(this).val();
                select = $("#colonia");
                select.empty();
                select.append(new Option("Selecciona una colonia", ""));
                $.ajax({
                    url: 'https://api.zippopotam.us/mx/' + zipCode,
                    type: 'GET',
                    dataType: 'json',
                    success: function (data) {
                        if (data.places && data.places.length > 0) {
                            $(data.places).each(function (key, val) {
                                select.append(new Option(val['place name'], val['place name']));
                                $("#estado").val(val['state']);

                            });
                        } else {
                            alert("Código postal no encontrado.");
                        }
                    },
                    error: function () {
                        alert("Error al obtener información del código postal.");
                    }
                });
            });

            $("#btnGuardarDireccion").click(function (e) {
                e.preventDefault();
                var isValid = true;
                $("#dvDatosDireccion").find("input[required], select[required]").each(function () {
                    if (!$(this).val()) {
                        isValid = false;
                        $(this).addClass("is-invalid");
                    } else {
                        $(this).removeClass("is-invalid");
                    }
                });

                if (!isValid) {
                    alert("Por favor, completa todos los campos requeridos.");
                    return;
                }

                
                let nombre = $("#nombre").val();
                let apellidos = $("#apellidos").val();
                let correo = $("#correo").val();
                let telefono = $("#tel").val();

                let calle = $("#calle").val();
                let numero_exterior = $("#numero-exterior").val();
                let numero_interior = $("#numero-interior").val();
                let colonia = $("#colonia").val();
                let estado = $("#estado").val();
                let ciudad = $("#ciudad").val();
                let zip_code = $("#zip-code").val();

                let data = {
                    nombre: nombre,
                    apellidos: apellidos,
                    correo: correo,
                    telefono: telefono,
                    calle: calle,
                    numero_exterior: numero_exterior,
                    numero_interior: numero_interior,
                    colonia: colonia,
                    estado: estado,
                    ciudad: ciudad,
                    zip_code: zip_code
                };

                $.ajax({
                    url: '/direcciones/agregar', // URL del endpoint
                    type: 'POST', // Método HTTP
                    contentType: 'application/json', // Tipo de contenido
                    data: JSON.stringify(data), // Datos a enviar al servidor
                    success: function (response) {
                        // Maneja la respuesta del servidor
                        //console.log(response);
                        cargarDirecciones();
                        
                    },
                    error: function (xhr, status, error) {
                        // Maneja errores
                        console.error('Error al agregar al carrito:', error);
                        alert('Error al agregar al carrito');
                    }
                });

                // Aquí puedes continuar con la lógica para guardar la dirección
                alert("Todos los campos requeridos están completos.");
            });


            $("#btnComprar").click(function (e) {
                var isValid = true;
                e.preventDefault();
                var idDireccion = $("#slcDireccionesGuardadas").val();
                if (idDireccion == null ) {
                    alert("Seleccione una dirección de envío");
                    return;
                }
                
                
                $("#dvDatosTarjeta").find("input[required]").each(function () {
                    if (!$(this).val()) {
                        isValid = false;
                        $(this).addClass("is-invalid");
                    } else {
                        $(this).removeClass("is-invalid");
                    }
                });

                if (!$("#terms").is(":checked")) {
                    alert("Debes aceptar los términos y condiciones.");
                    $("#terms").addClass("is-invalid");
                    return;
                }else{
                    $("#terms").removeClass("is-invalid");
                }

                if (!isValid) {
                    alert("Por favor, completa todos los datos bancarios.");
                    return;
                }

                var data = {
                    idDireccion: idDireccion,
                    idMetodo: 1
                };
                $.ajax({
                    url: '/carrito/checkout', // URL del endpoint
                    type: 'POST', // Método HTTP
                    contentType: 'application/json', // Tipo de contenido
                    data: JSON.stringify(data), // Datos a enviar al servidor
                    success: function (response) {
                        // Maneja la respuesta del servidor
                        console.log(response);
                        if (response.success) {
                            $("#dvCheckout").hide();
                            $("#msjSuccess").show();
                        } else {
                            alert(response.message);
                        }
                    },
                    error: function (xhr, status, error) {
                        // Maneja errores
                        console.error('Error al realizar el pedido:', error);
                        alert('Error al realizar el pedido. Inténtalo de nuevo más tarde.');
                    }
                });
            });
        });
        
        function cargarDirecciones() {
            $('#slcDireccionesGuardadas').empty(); // Limpiar el select antes de cargar nuevas opciones
            $.ajax({
                url: '/direcciones/consulta', // URL del endpoint
                type: 'POST', // Método HTTP
                contentType: 'application/json', // Tipo de contenido
                success: function (response) {
                    // Maneja la respuesta del servidor
                    if(response.data.length > 0){
                        $(response.data).each(function (key, val) {
                            $('#slcDireccionesGuardadas').append(new Option(val.direccion, val.id_direccion));
                        });
                        $("#noDirecciones").hide();
                        $("#dvDatosDireccion").hide();
                        $("#dvSelectDirecciones").show();

                    }else{
                        $("#noDirecciones").show();
                        $("#dvSelectDirecciones").hide();
                    }
                },
                error: function (xhr, status, error) {
                    // Maneja errores
                    console.error('Error al cargar categorías:', error);
                }
            });
        }

