import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("Warning: GEMINI_API_KEY is not defined in the environment. AI features will require enabling.");
}

// 1. Chat with Agronomist AI
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, language } = req.body;
    if (!message) {
       res.status(400).json({ error: "Message is required" });
       return;
    }

    const selectedLanguage = language || "English";

    if (!ai) {
      // Graceful fallback when Gemini is not initialized
      const text = getLocalChatResponse(message, selectedLanguage);
      res.json({ text });
      return;
    }

    const systemInstruction = 
      "You are 'Dr. Flora', a highly experienced, compassionate agronomist and digital extension advisor specifically built to close the 'Extension Gap' for smallholder farmers in West Africa (Nigeria, Ghana, Senegal, etc.). " +
      "Your mission is to provide low-cost, instant, highly professional agronomic and climate-smart advice. " +
      `You MUST respond fluently and naturally in the following user chosen language: ${selectedLanguage}. ` +
      "If the chosen language is Pidgin English, Yoruba, Hausa, Igbo, Twi, Wolof, French, or English, adopt the accurate socio-linguistic tone of a local West African farming expert. " +
      "Provide clear, actionable, and warm recommendations. For crop stress or pest queries (e.g., fall armyworm, cassava mosaic, yam anthracnose, soil acidity), give organic/low-cost home remedies and biological preventions alongside standard agricultural guidance. " +
      "Use bullet points and numbered guidelines where relevant. Keep answers highly accessible, clear, and focused on small-scale cultivation setups.";

    // Reconstruct conversation messages
    const formattedContents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        formattedContents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
    }

    formattedContents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });
      res.json({ text: response.text || "I was unable to formulate an answer. Could you please rephrase?" });
    } catch (apiError: any) {
      console.warn("Gemini API rate limited or failed in chat, using fallback:", apiError);
      const text = getLocalChatResponse(message, selectedLanguage);
      res.json({ text });
    }
  } catch (error: any) {
    console.error("Error in AI Chat:", error);
    res.status(200).json({ text: getLocalChatResponse(req.body.message || "", req.body.language || "English") });
  }
});

// Helper for chat fallbacks
function getLocalChatResponse(message: string, language: string) {
  const msgLower = message.toLowerCase();
  const lang = language || "English";

  if (lang === "Pidgin English") {
    if (msgLower.includes("yam") || msgLower.includes("water") || msgLower.includes("irrigate")) {
      return "Gbosa! For Yam production, oya listen close: make you put plenty dry grass (mulching) around Yam mounds. It go keep the ground cold and wet. If oga sun dey shine too hot, make you avoid weeding for afternoon to protect the roots. When you dey water, do am early morning before cockerel crow or evening time.";
    }
    if (msgLower.includes("maize") || msgLower.includes("pest") || msgLower.includes("armyworm")) {
      return "Aha! If Fall Armyworm dey chop your Maize leaves: quickly look inside the Maize center (whorl) for morning time, pick the worms. Another local trick: carry clean fine river sand or wood-ash, slide am inside the Maize center whorl. The worms go suffocate die sharp-sharp! For organic spray, spray neem leaf water mixed with small soap.";
    }
    if (msgLower.includes("cassava") || msgLower.includes("mosaic") || msgLower.includes("fly")) {
      return "Cassava Mosaic Virus no be play o! Na whiteflies dey carry am. If you see crop wey get yellow wrinkle leaves, carry out that plant immediately, burn am far from the farm! Next time, go meet extension office collect improved cassava cuttings like TME 419. You fit spray light soap-water to block the flies.";
    }
    return "Moni o! I be Dr. Flora, your farm companion. Currently our heavy cloud systems dey offline, but my local agronomy wisdom dey run full-time! Ask me anything about Yam mulch, Maize armyworms, Cassava mosaic cuts, or soil compost, and I go guide you sharp-sharp!";
  }

  if (lang === "Français") {
    if (msgLower.includes("igname") || msgLower.includes("eau") || msgLower.includes("irrigue")) {
      return "Bonjour! Pour la culture de l'igname: Il est impératif d'étaler un paillis épais d'herbe de savane ou de feuilles de palmier sèches sur vos buttes. Cela protège les tubercules de la chaleur extrême de l'après-midi et réduit l'évaporation de l'eau. Arrosez uniquement à l'aube ou au crépuscule.";
    }
    if (msgLower.includes("maïs") || msgLower.includes("ravageur") || msgLower.includes("chenille")) {
      return "Attention aux légionnaires d'automne sur le maïs! Examinez les cornets des feuilles tôt le matin pour écraser les chenilles. Vous pouvez verser du sable fin ou de la cendre de bois tamisée directement au cœur du cornet pour étouffer les larves. Utilisez un extrait aqueux de graines de neem en vaporisation.";
    }
    if (msgLower.includes("manioc") || msgLower.includes("mosaïque") || msgLower.includes("mouche")) {
      return "La mosaïque du manioc est transmise par les mouches blanches. Si un plant présente des feuilles déformées, déracinez-le et brûlez-le immédiatement. Pour vos prochaines parcelles, utilisez exclusivement des boutures de manioc certifiées résistantes (ex. IITA TME 419).";
    }
    return "Bonjour! Je suis le Docteur Flora. Notre connexion principale est temporairement surchargée, mais je fonctionne sur nos réserves d'agronomie locale d'urgence. Posez-moi vos questions sur le paillage de l'igname, le maïs, le manioc ou l'humidité des sols!";
  }

  // Default English / other speech fallbacks
  if (msgLower.includes("yam") || msgLower.includes("water") || msgLower.includes("irrigate") || msgLower.includes("moisture")) {
    return "White Yams require careful soil moisture regulation to ensure optimum starch enlargement. \n\n" +
           "1. **Mound Mulching**: Lay down a 5cm layer of dry guinea grass or palm fronds on white yam mounds to shield the soil from high midday evaporation.\n" +
           "2. **Irrigation Timing**: Irrigate before 07:30 AM or after 5:30 PM. This lets water penetrate deep into the ridges instead of triggering immediate evaporation losses.\n" +
           "3. **Physical Care**: Avoid weeding too close to emerging yam vine nodes to mitigate vine anthracnose vector entries.";
  }

  if (msgLower.includes("maize") || msgLower.includes("pest") || msgLower.includes("armyworm") || msgLower.includes("whorl")) {
    return "For Fall Armyworm (Spodoptera frugiperda) control in Maize plots, leverage these low-cost biopesticide and cultural defenses: \n\n" +
           "1. **Manual Inspection**: Search the central leaves (whorl) at sunrise when caterpillars are active. Crushing them manually blocks the growth cycle.\n" +
           "2. **Abrasive Suffocation**: Pour fine, dry river sand or cooled wood-ash directly into the Maize whorls. The abrasive crystals lacerate caterpillar skins and block their oxygen intake.\n" +
           "3. **Neem Extract Formulation**: Crush 50g of dried neem seeds/leaves in 1L of water. Steep overnight, filter, emulsify with 2ml of mild hand-soap, and spray directly into Maize crowns.";
  }

  if (msgLower.includes("cassava") || msgLower.includes("mosaic") || msgLower.includes("whitefly") || msgLower.includes("stem")) {
    return "Cassava Mosaic Disease (CMD) is a major viral challenge across West African smallholder plots, spread by whitefly insects: \n\n" +
           "1. **Rogue Early**: Instantly uproot any young cassava plant showing yellow wrinkling mosaic patterns. Carry it off-plot and bury or burn it.\n" +
           "2. **Resistant Stakes**: Only plant certified virus-resistant cassava cultivars (such as the improved TME 419 stake-cuttings available from extension seedbanks).\n" +
           "3. **Clay Dust Barrier**: Dusting healthy leaves with light wood-ashes or spraying a 1% eco-soap wash prevents whitefly settlement.";
  }

  if (msgLower.includes("cocoa") || msgLower.includes("pod") || msgLower.includes("fungus") || msgLower.includes("black pod")) {
    return "Black Pod disease in Cocoa is caused by Phytophthora spores under high humidity. \n\n" +
           "1. **Canopy Air Flow**: Prune dense overlapping branches near cocoa stems to let morning sun dry the lower trunk bark.\n" +
           "2. **Rogue Pods**: Harvest and bury infected, blackening pods at least 10 meters away from healthy trees.\n" +
           "3. **De-weeding Rhythms**: Keep understory weed canopies low to reduce humidity retention.";
  }

  return "Welcome back! I am Dr. Flora, your specialized West African farm extension agronomist. \n\n" +
         "Due to connection limits on our primary nodes, I have active backup systems ready to keep advising you offline. Check out these guidelines:\n" +
         "- **White Yam**: Keep root ridges protected from mid-day heating by putting down dry grass mulch.\n" +
         "- **Maize**: Put fine dry sand inside maize whorls to suffocate active armyworms.\n" +
         "- **Cassava**: Uproot any yellowing mosaic-shriveled plants immediately.\n" +
         "- **Soil Matrix**: Feed soil compost to replenish potassium after major surface rains.\n\n" +
         "How can I assist you with your crop registrations, weeding, or field calculations today?";
}

// 2. Generate Crop Newsletter Issues
app.post("/api/newsletter", async (req, res) => {
  try {
    const { cropName, topic } = req.body;
    if (!cropName || !topic) {
       res.status(400).json({ error: "Crop name and topic are required." });
       return;
    }

    if (!ai) {
      const { content } = getLocalNewsletter(cropName, topic);
      res.json({ content });
      return;
    }

    const prompt = 
      `Create an informative, seasonal farm newsletter issue titled 'Healthy Fields Weekly' focused on: \n` +
      `- Crop: ${cropName}\n` +
      `- Topic focus: ${topic}\n\n` +
      `Please structure it as follow in clean Markdown format (do not use raw asterisks outside standard bold syntax, and avoid raw HTML):\n` +
      `# Healthy Fields Weekly: Optimizing ${cropName}\n` +
      `*Written by Agri-Tech editorial team*\n\n` +
      `## Overview & Current Relevance\n` +
      `Explain why this topic is highly relevant for ${cropName} right now.\n\n` +
      `## 3 Actionable Agronomist Best Practices\n` +
      `Provide exactly three high-impact tips (e.g. soil moisture levels, exact fertilizer ratio, or pruning practices) for ${cropName} regarding ${topic}.\n\n` +
      `## Warning Signs to Watch For\n` +
      `Indicators of pest infestations, nutrient deficiencies or moisture stress related to this.\n\n` +
      `## Agri-Tech Quick Insight\n` +
      `A brief, smart ag-tech suggestion (like leveraging specific IoT sensors, weather predictions, or monitoring rhythms).`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          temperature: 0.8,
        }
      });
      res.json({ content: response.text || getLocalNewsletter(cropName, topic).content });
    } catch (apiError: any) {
      console.warn("Gemini API rate limited or failed in newsletter, using fallback:", apiError);
      const { content } = getLocalNewsletter(cropName, topic);
      res.json({ content });
    }
  } catch (error: any) {
    console.error("Error in Newsletter generator:", error);
    res.json({ content: getLocalNewsletter(req.body.cropName || "Cassava", req.body.topic || "Moisture").content });
  }
});

// Helper for newsletter fallbacks
function getLocalNewsletter(cropName: string, topic: string) {
  const cName = cropName.charAt(0).toUpperCase() + cropName.slice(1);
  const tName = topic.charAt(0).toUpperCase() + topic.slice(1);

  let content = "";
  
  if (tName.toLowerCase().includes("pest") || tName.toLowerCase().includes("disease")) {
    content = `# Healthy Fields Weekly: Optimizing ${cName}

*Written by Agri-Tech Editorial Team*

## Overview & Current Relevance
Pest infestations and plant pathogens represent a massive threat to the harvest security of West African smallholdings. Managing them proactively—especially under high tropical humidity bounds—is the single most effective way to eliminate the "Extension Gap" and keep crop yields high.

## 3 Actionable Agronomist Best Practices
1. **The Ash-Barrier Defense**: Sift clean, cold wood-ash from wood fires directly at the crop base or in Maize leaf whorls. This changes the soil canopy pH level and acts as a mechanical defense against burrowing armyworms and crawling root pests.
2. **Dynamic Pruning Cycles**: Carefully excise the lower third of overlapping leaves. This facilitates robust air ventilation, drying out residual morning condensation that promotes fungal spore germination (such as leaf spot or blight).
3. **Biological Soap Sprays**: Mix 10ml of mild organic liquid soap with a warm water extract of crushed neem seeds (50ml). Spray this mixture under developing leaves early in the morning to repel whiteflies and aphids safely.

## Warning Signs to Watch For
- **Whorl Sawdust (Frass)**: A clear indicator of active Fall Armyworms burrowing in Maize grids.
- **Speckled White Specks**: Whitefly nests underneath Cassava canopy structures, which transmit devastating mosaic viruses.
- **Anthracnose Spots**: Tiny, dark purple or brown indented circular lesions spreading on Yam vines.

## Agri-Tech Quick Insight
Try establishing natural barrier borders. Planting visual buffer strips like Cowpea seeds or Pigeon peas beside your high-density ${cName} rows disrupts the travel paths of insects and catches airborne fungal spores before they touch your main cash crop.`;
  } else if (tName.toLowerCase().includes("water") || tName.toLowerCase().includes("irrigate") || tName.toLowerCase().includes("moisture")) {
    content = `# Healthy Fields Weekly: Optimizing ${cName}

*Written by Agri-Tech Editorial Team*

## Overview & Current Relevance
Soil moisture is the lifeblood of ${cName}. Without smart, localized moisture management, smallholder farms are exposed to severe soil evaporation loss. Maintaining a stable rhizosphere temperature is crucial to support rapid tuber or root development.

## 3 Actionable Agronomist Best Practices
1. **Saturated Organic Mulching**: Lay down a 5cm thick blanket of dry guinea grass or fan-palm leaves along crop ridges. This keeps root-zone soil temperature cool and blocks up to 80% of direct sun evaporation.
2. **Twilight Drip Windows**: Never irrigate during peak solar hours (11:00 AM to 3:00 PM). Schedule watering for early morning (before 07:30) or late evening to let water sink deep down into the root blocks.
3. **Check Density Matrices**: Align crop spacing with optimal extension density rules. For instance, planting Cassava exactly 1m x 1m ensures leaves grow into a solid self-shading green canopy that traps ground humidity.

## Warning Signs to Watch For
- **Midday Leaf Cupping**: Drooping and folding leaf edges show severe plant transpiration stress.
- **Topsoil Cracking**: Compacted dry soil lines indicate root moisture has dropped below critical 25% levels.
- **Yam Vine Wilt**: Emerging yam vine tips drying off and yellowing near mound bases.

## Agri-Tech Quick Insight
Construct simple, small soil bunds or shallow crescent-shaped drainage ridges. These earth structures slow down storm water runoff, forcing heavy rains to penetrate downwards into the subsoil rather than washing away fertile topsoil.`;
  } else {
    // General Agronomic Care Topic
    content = `# Healthy Fields Weekly: Optimizing ${cName}

*Written by Agri-Tech Editorial Team*

## Overview & Current Relevance
Sustainable crop stewardship requires an integrated approach to soil conditioning, weeding, and timely plant support. To achieve maximum yields of ${cName}, smallholder farmers must combine proven traditional practices with modern extension advice.

## 3 Actionable Agronomist Best Practices
1. **Integrated Weed Management**: Manually pull weeds when soil is soft after light rains, before whiteflies can nest on weed leaves. Keep a 1-meter radius around crop bases completely clear of weeds.
2. **Organic Compost Dressing**: Apply fully decomposed compost rich in organic material into the soil ridges prior to seasonal mound building. This acts as a slow-release sponge of NPK nutrients.
3. **Safe Ridge Aeration**: Loosen soil borders carefully using local hand hoes. Avoid direct contact with growing roots or Yam vine crowns, as wounds invite bacterial fungal rot.

## Warning Signs to Watch For
- **General Foliage Pale-Yellowing**: Usually flags deep nitrogen deficits or poor root oxygen due to compacted clay soils.
- **Stunted Canopy Growth**: Indicates either intense resources competition from invasive grasses or low soil organic matter.
- **Premature Flower Drop**: Flags severe heat stress or lack of vital micronutrients in the root zone.

## Agri-Tech Quick Insight
Introduce leguminous cover crops (such as groundnuts or cowpeas) between ${cName} sections. These cover crops naturally fix atmospheric nitrogen into the soil, providing free organic fertilization while keeping weed numbers down!`;
  }

  return { content };
}

// 3. Weather Advisor for Field Work
app.post("/api/weather-advisor", async (req, res) => {
  try {
    const { location, temp, humidity, condition, rainProb, crops } = req.body;

    if (!ai) {
      const data = getLocalWeatherAdvice(location, temp, humidity, condition, rainProb, crops);
      res.json(data);
      return;
    }

    const cropsList = Array.isArray(crops) ? crops.join(", ") : "general crops";

    const prompt = 
      `The local weather for a West African smallholder farmer at regional station '${location}' is: \n` +
      `- Temperature: ${temp}°C\n` +
      `- Relative Humidity: ${humidity}%\n` +
      `- Condition: ${condition}\n` +
      `- Rainfall Probability: ${rainProb}%\n` +
      `- Crops in cultivation: ${cropsList}\n\n` +
      `Based on these conditions, act as a localized agricultural expert for West Africa and generate: \n` +
      `1. A short, punchy 1-sentence Agronomic Summary statement (e.g., 'Perfect humidity levels for early morning soil loosening but prepare canopy protective covers for heavy rain'). \n` +
      `2. Exactly 3 explicit alerts or task recommendations (e.g., 'Soil Moisture: Hold off on drip irrigation due to ambient West African savannah/rainforest humidity levels', 'Pest alert: High humidity accelerates fungus development on cocoa stems', 'Action check: Lay organic mulch around cassava roots to reduce topsoil heating'). \n` +
      `Keep the alerts concise and highly customized to smallholder regional practices. Output JSON with fields: 'summary' (string) and 'alerts' (array of strings).`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.5,
        }
      });
      res.json(JSON.parse(response.text?.trim() || "{}"));
    } catch (apiError: any) {
      console.warn("Gemini API rate limited or failed in weather advisor, using fallback:", apiError);
      const data = getLocalWeatherAdvice(location, temp, humidity, condition, rainProb, crops);
      res.json(data);
    }
  } catch (error: any) {
    console.error("Error in weather advisor:", error);
    const fallbackData = getLocalWeatherAdvice(
      req.body.location || "Ibadan, Nigeria",
      req.body.temp || 29,
      req.body.humidity || 75,
      req.body.condition || "Light Shower",
      req.body.rainProb || 60,
      req.body.crops || []
    );
    res.json(fallbackData);
  }
});

// Helper for weather fallbacks
function getLocalWeatherAdvice(location: string, temp: number, humidity: number, condition: string, rainProb: number, crops: string[]) {
  const cropList = crops && crops.length > 0 ? crops : ["Cassava", "Maize", "Yam"];
  let summary = "";
  const alerts: string[] = [];

  const condLower = (condition || "").toLowerCase();

  if (rainProb > 50 || condLower.includes("shower") || condLower.includes("rain")) {
    summary = `Rain anticipated over ${location || "fields"}. Keep drainage lanes clear and delay chemical spraying.`;
    alerts.push("Mulching & Runoff: Shield Yam mounds with grass; heavy downpours wash away critical ridge soils.");
    alerts.push("Disease Check: Standing moisture triggers Fungal Spots and Yam Anthracnose spore spreads.");
    alerts.push("Irrigation Action: Shut down manual watering lines. Natural rainfall is sufficient today.");
  } else if (temp > 32 || condLower.includes("dust") || condLower.includes("sunny")) {
    summary = `High temperatures and drying drafts observed across ${location || "farming region"}. Preserve soil moisture canopies.`;
    alerts.push("Water Preservation: Lay down thick guinea-grass mulch layers to shield root rhizosphere bases from dry solar winds.");
    alerts.push("Irrigation Timing: Push watering exclusively to cooler twilight or dawn loops to completely bypass severe evaporation.");
    alerts.push("Pest Alert: Warm dry periods increase Whitefly multiplication rates. Inspect Cassava leaves.");
  } else {
    summary = `Mild and optimal weather conditions at ${location || "the farm"}. Exceptional timing for overall crop care and light weeding.`;
    alerts.push("Soil Management: Excellent state for gentle ridge aerations around growing roots.");
    alerts.push("Nutritional Wash: Ideal time to apply a preventative cold wood-ash emulsion to soil bases.");
    alerts.push("Caterpillar Sweep: Manually inspect inner Maize crowns for any early-stage Fall Armyworm eggs.");
  }

  // Refine advice for requested crops
  if (cropList.some(c => c.toLowerCase().includes("cocoa"))) {
    if (humidity > 70) {
      alerts.push("Cocoa Warning: relative humidity bounds are high; clear damp low-growth forest branches to let sunshine sanitize trunks.");
    } else {
      alerts.push("Cocoa Spot check: Evaluate younger cacao node sections for traces of black pod mold.");
    }
  }

  if (cropList.some(c => c.toLowerCase().includes("maize"))) {
    if (rainProb > 40) {
      alerts.push("Maize Field: Postpone applying solid granular urea topdress; rain runoff will leach nutrients away.");
    } else {
      alerts.push("Maize Feeding: Soil parameters stable. Apply compost around roots if stalks show a slight yellow tinge.");
    }
  }

  return { summary, alerts: alerts.slice(0, 3) };
}

async function startServer() {
  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server fully operational on http://0.0.0.0:${PORT}`);
  });
}

startServer();
