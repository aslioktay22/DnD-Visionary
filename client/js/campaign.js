
// Active Member Count Script (might work)

// Replace with actual user account ID from backend
    const currentAccountId = "admin";
    // Unique identifier for this specific page
    const pageChannel = "page_campaign";

    const pubnub = new PubNub({
      publishKey: "YOUR_PUBLISH_KEY",
      subscribeKey: "YOUR_SUBSCRIBE_KEY",
      userId: currentAccountId // Ensures one account with multiple tabs counts properly
    });

    // Update the HTML whenever someone joins or leaves
    pubnub.addListener({
      presence: function(event) {
        document.getElementById("active-count").innerText = event.occupancy;
      }
    });

    // Subscribe to the specific page's channel with presence tracking
    pubnub.subscribe({
      channels: [pageChannel],
      withPresence: true
    });

//  Campaign Session Button Script
    document.querySelectorAll('.session-btn').forEach(button => {
      button.addEventListener('click', () => {
        const selectedID = button.dataset.sessionID;
        sessionStorage.setItem('activeCampaign', selectedID);
        window.location.href = 'campaignViewer.html';
      });
    });
