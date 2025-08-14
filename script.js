window.jsPDF = window.jspdf.jsPDF;

const fileInput = document.getElementById('fileInput');
const preview = document.getElementById('preview');
const convertBtn = document.getElementById('convertBtn');
const doneMessage = document.getElementById('doneMessage');
const uploadArea = document.getElementById('upload-area');

let images = [];


uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.classList.add('dragging');
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.classList.remove('dragging');
});

uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.classList.remove('dragging');
  handleFiles(e.dataTransfer.files);
});

fileInput.addEventListener('change', () => {
  handleFiles(fileInput.files);
  // Reset file input so same file can be re-selected if needed
  fileInput.value = '';
});

function handleFiles(files) {
  Array.from(files).forEach(file => {
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = function(event) {
      const img = new Image();
      img.src = event.target.result;
      img.onload = function() {
        images.push(img);
        const wrapper = document.createElement('div');
        wrapper.className = 'image-wrapper';

        const imgElement = document.createElement('img');
        imgElement.src = img.src;

        const deleteBtn = document.createElement('button');
        deleteBtn.innerText = '✖';
        deleteBtn.className = 'delete-btn';

        deleteBtn.onclick = () => {
          preview.removeChild(wrapper);
          images = images.filter(i => i !== img);
        };

        wrapper.appendChild(imgElement);
        wrapper.appendChild(deleteBtn);
        preview.appendChild(wrapper);
      };
    };
    reader.readAsDataURL(file);
  });
}

convertBtn.addEventListener('click', () => {
  if (images.length === 0) return alert("Please upload at least one image.");

  const pdf = new jsPDF();
  const compress = document.getElementById('compress').checked;
  const addBorders = document.getElementById('addBorders').checked;
  const borderSize = parseInt(document.getElementById('borderSize').value) || 0;
  const borderColor = document.getElementById('borderColor').value || "#000000";
  const rotate = document.getElementById('rotate').checked;
  const angle = parseInt(document.getElementById('rotationAngle').value) || 0;
  const addText = document.getElementById('addText').value;
  const useMargins = document.getElementById('customMargins').checked;
  const marginSize = parseInt(document.getElementById('marginSize').value) || 0;

  images.forEach((img, index) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    let width = img.width;
    let height = img.height;

    canvas.width = width + marginSize * 2 + borderSize * 2;
    canvas.height = height + marginSize * 2 + borderSize * 2;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (addBorders) {
      ctx.fillStyle = borderColor;
      ctx.fillRect(marginSize, marginSize, canvas.width - marginSize * 2, canvas.height - marginSize * 2);
    }

    ctx.drawImage(
      img,
      marginSize + borderSize,
      marginSize + borderSize,
      width,
      height
    );

    if (addText) {
      ctx.fillStyle = "#000000";
      ctx.font = "20px Arial";
      ctx.fillText(addText, 10, canvas.height - 20);
    }

    const imgData = canvas.toDataURL('image/jpeg', compress ? 0.5 : 1.0);

    if (index !== 0) pdf.addPage();
    if (rotate) {
      pdf.addImage(imgData, "JPEG", 10, 10, 180, 250, undefined, "FAST", angle);
    } else {
      pdf.addImage(imgData, "JPEG", 10, 10, 180, 250);
    }
  });

  pdf.save("converted.pdf");

  doneMessage.style.display = 'block';
  setTimeout(() => {
    doneMessage.style.display = 'none';
  }, 5000);
});