/* document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("frmAuth");
  const errorMessages = document.querySelectorAll(".error-message");

  form.addEventListener('submit', async (event) => {
    event.preventDefault(); // Evita que el formulario se envíe de forma predeterminada

    // Captura los datos del formulario
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
        // Envía los datos al backend usando Fetch API
        const response = await fetch('/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();
        if (response.ok) {
            alert(`Usuario registrado con éxito. ID: ${result.userId}`);
        } else {
            alert(`Error: ${result.error}`);
        }
    } catch (error) {
        console.error('Error al realizar el registro:', error);
        alert('Ocurrió un error al intentar registrar el usuario.');
    }
});
}); */