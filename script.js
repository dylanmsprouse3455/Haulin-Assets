// Run after the page is ready so the cards/modal always exist before we bind clicks.
document.addEventListener("DOMContentLoaded", () => {
  // LOGO INTRO
  const introScreen = document.getElementById("introScreen");

  if (introScreen) {
    setTimeout(() => {
      introScreen.classList.add("hide");
    }, 1600);

    setTimeout(() => {
      introScreen.style.display = "none";
    }, 2300);
  }

  // MOBILE MENU
  const menuBtn = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      nav.classList.toggle("open");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
      });
    });
  }

  // MATERIAL MODAL DATA
  const materialData = {
    rock: {
      title: "Rock",
      img: "rock.png",
      description:
        "Rock is a strong material used for driveways, base layers, drainage areas, and general property improvement.",
      uses:
        "Driveways, drainage, parking areas, base layers, muddy spots, and construction access.",
      notes:
        "Rock comes in sizes from ½ inch to surge stone. Size and type can affect price and availability. The right choice depends on the job site and what you’re using it for."
    },

    "pea-gravel": {
      title: "Pea Gravel",
      img: "material-thumbs/pea-gravel-delivery.jpg",
      description: "Decorative pea gravel is a small, rounded gravel commonly used for landscaping and decorative ground cover.",
      uses: "Landscaping, decorative areas, garden paths, and walkways.",
      notes: "Available on weekdays. Call to confirm availability, material suitability, and delivered pricing."
    },

    "fill-dirt": {
      title: "Fill Dirt",
      img: "fill-dirt.png",
      description:
        "Fill dirt is commonly used to build up low areas, fill holes, level rough ground, and prepare areas for future work.",
      uses:
        "Filling holes, leveling yards, building up low spots, rough grading, and property correction.",
      notes:
        "Fill dirt is not usually the best choice for planting grass or gardens. Top soil is better for finished growing areas."
    },

    "top-soil": {
      title: "Top Soil",
      img: "top-soil.png",
      description:
        "Top soil is the upper, richer layer of soil used for growing grass, plants, and improving landscaping areas.",
      uses:
        "Lawns, gardens, flower beds, landscaping, yard repair, and final surface layers.",
      notes:
        "Topsoil is available screened or unscreened. It’s best for growing grass and plants or finishing a surface, not for deep structural fill."
    },

    compost: {
      title: "Compost",
      img: "compost.png",
      description: "Compost adds organic matter to soil and is commonly used to improve garden and landscaping soil.",
      uses: "Gardens, flower beds, soil improvement, and landscaping.",
      notes: "Call to confirm the available compost type, price, and suitability for your project."
    },

    mulch: {
      title: "Mulch",
      img: "mulch.png",
      description:
        "Mulch is used for landscaping, flower beds, moisture control, and improving the look of outdoor areas.",
      uses:
        "Flower beds, landscaping, trees, curb appeal, weed control, and moisture retention.",
      notes:
        "Mulch helps protect soil, hold moisture, reduce weeds, and gives the property a cleaner finished look."
    },

    shale: {
      title: "Shale",
      img: "shale.png",
      description:
        "Shale is a practical, affordable material often used for driveways, access roads, muddy areas, and rough parking areas.",
      uses:
        "Driveways, muddy entrances, job sites, access roads, rough parking areas, and farm/property roads.",
      notes:
        "Crushed blue shale can be a cheaper alternative to expensive quarry stone for many practical jobs. Shale is also available seven days a week."
    },

    "crushed-blue-shale": {
      title: "Crushed Blue Shale",
      img: null,
      description: "Crushed blue shale can be an affordable alternative to two-inch quarry stone for many practical hauling projects.",
      uses: "Driveways, muddy areas, job site entrances, access roads, and rough parking areas.",
      notes: "Available seven days a week. Call to confirm suitability and delivered pricing."
    },

    sand: {
      title: "Sand",
      img: "sand.png",
      description:
        "Sand is used for leveling, bedding, drainage support, and certain construction or landscaping needs.",
      uses:
        "Leveling, bedding pipe or block, drainage support, landscaping, and certain construction jobs.",
      notes:
        "The right sand depends on the project. Some jobs need specific types of sand, so the details should be confirmed first."
    },

    "concrete-block": {
      title: "Concrete Block",
      img: "concrete-block.png",
      description:
        "Concrete block hauling is useful when removing old block, broken concrete, or leftover masonry material.",
      uses:
        "Cleanup, removal, tear-outs, old block, broken concrete, and construction debris hauling.",
      notes:
        "Concrete and block loads may depend on weight, access, dump location, and whether the material is clean or mixed with debris."
    },

    "demo-material": {
      title: "Demo Material",
      img: "demo-material.png",
      description:
        "Demo material hauling helps clear out job sites, cleanup projects, old structures, and property debris.",
      uses:
        "Job site cleanup, tear-outs, construction debris, property cleanup, and hauling unwanted material.",
      notes:
        "Some demo material may require special disposal depending on what it contains. Details should be confirmed before hauling."
    }
  };

  // MATERIAL MODAL
  const materialModal = document.getElementById("materialModal");
  const materialClose = document.getElementById("materialClose");
  const materialModalImg = document.getElementById("materialModalImg");
  const materialModalTitle = document.getElementById("materialModalTitle");
  const materialModalDescription = document.getElementById("materialModalDescription");
  const materialModalUses = document.getElementById("materialModalUses");
  const materialModalNotes = document.getElementById("materialModalNotes");

  const modalReady =
    materialModal &&
    materialClose &&
    materialModalImg &&
    materialModalTitle &&
    materialModalDescription &&
    materialModalUses &&
    materialModalNotes;

  function openMaterialModal(materialKey) {
    if (!modalReady) return;

    const material = materialData[materialKey];
    if (!material) return;

    materialModalImg.hidden = !material.img;
    if (material.img) {
      materialModalImg.src = material.img;
      materialModalImg.alt = `${material.title} material`;
    } else {
      materialModalImg.removeAttribute("src");
      materialModalImg.alt = "";
    }
    materialModalTitle.textContent = material.title;
    materialModalDescription.textContent = material.description;
    materialModalUses.textContent = material.uses;
    materialModalNotes.textContent = material.notes;

    materialModal.classList.add("active");
    document.body.classList.add("modal-open");
  }

  function closeMaterialModal() {
    if (!materialModal) return;

    materialModal.classList.remove("active");
    document.body.classList.remove("modal-open");
  }

  // Event delegation makes the whole card/image/title area clickable,
  // even if the user taps directly on the image or text inside the card.
  document.addEventListener("click", (event) => {
    const materialCard = event.target.closest(".material-card[data-material]");

    if (materialCard) {
      event.preventDefault();
      openMaterialModal(materialCard.dataset.material);
      return;
    }

    if (event.target === materialModal || event.target === materialClose) {
      closeMaterialModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMaterialModal();
    }
  });
});
