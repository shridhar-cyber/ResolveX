
const Ticket = require("../models/Ticket");

const generateTicketNumber = async () => {
    const latestTicket = await Ticket.findOne({
        ticketNumber: { $exists: true, $ne: null },
    })
        .sort({ createdAt: -1 })
        .select("ticketNumber");

    let nextNumber = 1001;

    if (latestTicket && latestTicket.ticketNumber) {
        const currentNumber = parseInt(
            latestTicket.ticketNumber.split("-")[1],
            10
        );

        if (!Number.isNaN(currentNumber)) {
            nextNumber = currentNumber + 1;
        }
    }

    return `RX-${nextNumber}`;
};

module.exports = generateTicketNumber;
