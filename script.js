const themeToggle=document.querySelector('.theme-toggle');
const promptBtn=document.querySelector('.prompt-btn');
const generateBtn=document.querySelector('.generate-btn');


const promptInput=document.querySelector('.prompt-input');
const promptForm=document.querySelector('.prompt-form');

const modelSelect=document.getElementById('model-select');
const countSelect=document.getElementById('count-select');
const ratioSelect=document.getElementById('ratio-select');

const gridGallery=document.querySelector('.gallery-grid');

const API_KEY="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"



const examplePrompts=[

     "A magic forest with glowing plants and fairy homes among giant mushrooms",
  "An old steampunk airship floating through golden clouds at sunset",
  "A future Mars colony with glass domes and gardens against red mountains",
  "A dragon sleeping on gold coins in a crystal cave",
  "An underwater kingdom with merpeople and glowing coral buildings",
  "A floating island with waterfalls pouring into clouds below",
  "A witch's cottage in fall with magic herbs in the garden",
  "A robot painting in a sunny studio with art supplies around it",
  "A magical library with floating glowing books and spiral staircases",
  "A Japanese shrine during cherry blossom season with lanterns and misty mountains",
  "A cosmic beach with glowing sand and an aurora in the night sky",
  "A medieval marketplace with colorful tents and street performers",
  "A cyberpunk city with neon signs and flying cars at night",
  "A peaceful bamboo forest with a hidden ancient temple",
  "A giant turtle carrying a village on its back in the ocean",
];

//set theme based on saved preference or system default

(()=>{
    // 1. Check if user has previously saved a theme in localStorage
    const savedTheme = localStorage.getItem("theme");

    // 2. Detect system preference (dark/light mode)
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme:dark)").matches;

    // 3. Decide whether dark theme should be active
    const isDarkTheme = savedTheme === "dark" || (!savedTheme && systemPrefersDark);

    // 4. Apply theme class to body
    document.body.classList.toggle('dark-theme', isDarkTheme);

    // 5. Update theme toggle button icon (moon/sun)
    themeToggle.querySelector('i').className = isDarkTheme 
        ? "fa-solid fa-sun"   // sun means "currently dark mode → can switch to light"
        : "fa-solid fa-moon"; // moon means "currently light mode → can switch to dark"
})();






//switch between light and dark themes
const toggleTheme = () => {
   const isDarkTheme = document.body.classList.toggle('dark-theme');
   themeToggle.querySelector('i').className = 
       isDarkTheme ? "fa-solid fa-sun" : "fa-solid fa-moon";
}



// Fill prompt input with random example
promptBtn.addEventListener('click',()=>{

    const prompt= examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
    promptInput.value=prompt;
    promptInput.focus();

})
themeToggle.addEventListener('click', toggleTheme);

//calculate width/height based on chosen ratio
const getImageDimensions= (aspectRatio, baseSize =512)=>{
const[width,height]= aspectRatio.split("/").map(Number);
const scaleFactor=baseSize/ Math.sqrt( width*height);

let calculateWidth =Math.round(width*scaleFactor);
let calculateHeight=Math.round(height*scaleFactor);

//Ensure dimensions are multiple of 16(AI model requirements)

calculateWidth=Math.floor(calculateWidth/16)*16;
calculateHeight=Math.floor(calculateHeight/16)*16;

return{width:calculateWidth, height:calculateHeight};
};


// replace loading spinner with the actual image
const updateImageCards=(imgIndex, imgUrl)=>{
  const imgCard =document.getElementById(`img-card-${imgIndex}`);
  if(!imgCard) return;

  imgCard.classList.remove('loading');
  imgCard.innerHTML=`  <img src="${imgUrl}"  class="result-img">
                       <div class="img-overlay">
                           <a href="${imgUrl} " class="img-download-btn" download="${Date.now()}.png" >
                            <i class="fa-solid fa-download"></i>
                           </a>

                       </div>`

}

// Send request to Hugging face Api to create images
const generateImages=async(selectModel,imageCount,aspectRatio,promptText)=>{

  const MODEL_URL=`https://api-inference.huggingface.co/models/${selectModel}`;
  const {width,height}=getImageDimensions(aspectRatio);
generateBtn.setAttribute("disabled","true");

//create an array of image generation promises

const imagePromises = Array.from({length:imageCount}, (_, i) => (async () => {
    try {
        const response = await fetch(MODEL_URL, {
            headers: {
                Authorization: `Bearer ${API_KEY}`,
                "Content-Type": "application/json",
                "x-use-cache": "false"
            },
            method: "POST",
            body: JSON.stringify({
                inputs: promptText,
                parameters: { width, height }
            })
        });

        if (!response.ok) throw new Error((await response.json())?.error);
//convert response to an image URL and update the image card
        const result = await response.blob();
        updateImageCards(i, URL.createObjectURL(result));
    } catch (err) {
        console.log(err);

        const imgCard=document.getElementById(`img-card-${i}`);
        imgCard.classList.replace("loading","error");
        imgCard.querySelector("status-text").textContent="Generation failed! check console for more details"
    }
})());


await Promise.allSettled(imagePromises)
generateBtn.removeAttribute("disabled");

};


// create placeholder cards with loading spinners
 const  createImageCards=(selectModel,imageCount,aspectRatio,promptText)=>{

    gridGallery.innerHTML="";

    for(let i=0;i<imageCount;i++){
          gridGallery.innerHTML+=` <div class="img-card  loading" id="img-card-${i}" style="aspect-ratio:${aspectRatio}">

                       <div class="status-container">

                        <div class="spinner"></div>
                                               
                      <i class="fa-solid fa-triangle-exclamation"></i>
                         <p class="status-text">Generating...</p>
                       </div>

                    
                      
                 </div>`;
    }

    generateImages(selectModel,imageCount,aspectRatio,promptText);


 }

//handle Form submission


const handleFormSubmit=(e)=>{
    e.preventDefault();

    // get form values
    const selectModel = modelSelect.value;
    const imageCount = parseInt(countSelect.value) || 1;
    const aspectRatio=ratioSelect.value || "1/1";
    const promptText = promptInput.value.trim();

   createImageCards(selectModel,imageCount,aspectRatio,promptText)

  
}
promptForm.addEventListener('submit', handleFormSubmit);