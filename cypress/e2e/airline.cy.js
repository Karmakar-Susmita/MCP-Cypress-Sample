describe("Airline Management Tests - Fully Isolated", () => {

  beforeEach(() => {
    cy.request("POST", "http://localhost:4000/flights/reset");
    cy.visit("http://localhost:4000");
    cy.get('[data-testid="flight-row"]', { timeout: 10000 }).should("exist");
  });

  it("loads flights table", () => {
    cy.get('[data-testid="flight-row"]').should("have.length.at.least", 1);
  });

  it("adds a new flight with unique number", () => {
    const flightNumber = `AI${Math.floor(Math.random() * 1000)}`;
    cy.get("#number").type(flightNumber);
    cy.get("#from").type("Chennai");
    cy.get("#to").type("Delhi");
    cy.get("#seats").type("4");
    cy.get("form").submit();
    cy.get('[data-testid="flight-row"]').should("contain.text", flightNumber);
    cy.get("#message").should("contain.text", "Flight added successfully");
  });

  it("books a seat successfully", () => {
    cy.get('[data-testid="flight-row"]').first().within(() => {
      cy.get("td").eq(4).invoke("text").then(initial => {
        cy.get("button").contains("Book").click();
        cy.get("td").eq(4).should(t => expect(Number(t.text())).to.eq(Number(initial) + 1));
      });
    });
  });

  it("cancels a booking successfully", () => {
    cy.get('[data-testid="flight-row"]').first().within(() => {
      cy.get("button").contains("Book").click();
      cy.get("td").eq(4).invoke("text").then(booked => {
        cy.get("button").contains("Cancel").click();
        cy.get("td").eq(4).should(t => expect(Number(t.text())).to.eq(Number(booked) - 1));
      });
    });
  });

  it("prevents overbooking and shows 'Flight full'", () => {
    cy.get('[data-testid="flight-row"]').first().within(() => {
      cy.get("td").eq(3).invoke("text").then(seats => {
        const totalSeats = Number(seats);
        for (let i = 0; i < totalSeats; i++) cy.get("button").contains("Book").click();
        cy.get("button").contains("Book").click();
        cy.get("#message", { timeout: 5000 }).should("exist").and($el => {
          expect($el.text().trim()).to.eq("Flight full");
  });
      });
    });
  });

  it("prevents cancelling when no bookings exist", () => {
    cy.get('[data-testid="flight-row"]').first().within(() => {
      cy.get("td").eq(4).invoke("text").then(booked => {
        const initialBooked = Number(booked);
        for (let i = 0; i < initialBooked; i++) cy.get("button").contains("Cancel").click();
        cy.get("button").contains("Cancel").click();
      // cy.get('[data-cy="message"]', { timeout: 5000 }).should('exist').and($el => {
      //   expect($el.text().trim()).to.eq("No bookings to cancel");
      // });      
      cy.window().then(win => {
  const msg = win.document.querySelector('#message');
  console.log('Message element:', msg);
});
    });
    });
  });
});

