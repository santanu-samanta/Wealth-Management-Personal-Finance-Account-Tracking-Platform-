const { addAsset, insuranceSchema } = require("../middleware/validators");
const Asset = require("../models/Asset");

const Debt = require("../models/Debt");
const Insurance = require("../models/insurence");
const Subscription = require("../models/Subscription");
const TransitionPlan = require("../models/TransitionPlan");
const Utility = require("../models/Utility");

exports.dashboard = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Fetch all data in parallel
        const [assets, debts, insurance, transitionPlan, subscription] = await Promise.all([
            Asset.find({ user: userId, isDelete: false }),
            Debt.find({ user: userId }),
            Insurance.find({ user: userId }),
            TransitionPlan.findOne({ userId: userId }),
            Subscription.findById(req.user.subscription?.plan)
        ]);

        // Calculate totals
        const totalAssets = assets.reduce((sum, a) => sum + a.value, 0);
        const totalDebts = debts.reduce((sum, d) => sum + d.amount, 0);
        const totalInsurance = insurance.reduce((sum, i) => sum + i.coverageAmount, 0);
        const netWorth = totalAssets - totalDebts;

        // Counts for quick stats
        const assetCount = assets.length;
        const debtCount = debts.length;
        const insuranceCount = insurance.length;

        // Asset distribution by type
        const assetByType = assets.reduce((acc, asset) => {
            acc[asset.type] = (acc[asset.type] || 0) + asset.value;
            return acc;
        }, {});

        // Debt distribution by type
        const debtByType = debts.reduce((acc, debt) => {
            acc[debt.type] = (acc[debt.type] || 0) + debt.amount;
            return acc;
        }, {});

        // Upcoming insurance renewals
        const now = new Date();
        const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const upcomingRenewals = insurance.filter(ins => {
            const endDate = new Date(ins.endDate);
            return endDate > now && endDate <= thirtyDaysFromNow;
        });

        // Recent activity
        const recentAssets = [...assets]
            .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
            .slice(0, 3);
        
        const recentDebts = [...debts]
            .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
            .slice(0, 3);

        res.render("dashboard/index", {
            user: req.user,
            totalAssets,
            totalDebts,
            totalInsurance,
            netWorth,
            assetCount,
            debtCount,
            insuranceCount,
            assets: recentAssets,
            debts: recentDebts,
            insurance: upcomingRenewals,
            transitionPlan,
            subscription,
            assetByType,
            debtByType,
            chartData: {
                assetLabels: Object.keys(assetByType),
                assetValues: Object.values(assetByType),
                debtLabels: Object.keys(debtByType),
                debtValues: Object.values(debtByType)
            }
        });
    } catch (error) {
        console.error("Dashboard error:", error);
        res.status(500).render("error", { 
            message: "Failed to load dashboard data",
            error: process.env.NODE_ENV === 'development' ? error.message : null
        });
    }
};
exports.addAssets = async (req, res) => {
    try {
        const assets = await Asset.find({ user: req.user._id });
        res.render("dashboard/addassets", { assets, user: req.user });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};
// add assist data in db
exports.addAsset = async (req, res) => {
    try {
        const user = req.user;
        const { error, value } = addAsset.validate(req.body);

        if (error) {
            console.log(error);
            const messages = error.details.map((d) => d.message);
            req.flash("warning", messages);
            return res.redirect("/add-assets");
        }

        const asset = new Asset({
            user: user.id,
            type: value.type,
            provider: value.name,
            value: value.value,
            description: value.description,
        });

        const mydata = await asset.save();

        req.flash("success", "Asset added successfully");
        return res.redirect("/add-assets");
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};

exports.showEditAssetForm = async (req, res) => {
    try {
        const user = req.user;
        const assetId = req.params.id;

        // Find the asset
        const asset = await Asset.findOne({
            _id: assetId,
            user: user.id,
        });

        if (!asset) {
            req.flash(
                "error",
                "Asset not found or you do not have permission to edit it"
            );
            return res.redirect("/assets");
        }
        req.flash("success", "Asset Update Sucessfully");
        return res.render("dashboard/editassets", {
            title: "Edit Asset",
            user: req.user,
            asset: asset,
        });
    } catch (error) {
        console.error("Error loading edit asset form:", error);
        req.flash("error", "Failed to load asset");
        res.redirect("/assets");
    }
};
// Update asset
exports.updateAsset = async (req, res) => {
    try {
        console.log("hello");
        const user = req.user;
        const assetId = req.params.id;

        // Validate input using Joi
        const { error, value } = addAsset.validate(req.body);

        if (error) {
            const messages = error.details.map((d) => d.message);
            req.flash("warning", messages.join(", "));
            return res.redirect(`/edit-asset/${assetId}`);
        }

        // Check if asset exists and belongs to user
        const existingAsset = await Asset.findOne({
            _id: assetId,
            user: user.id,
        });

        if (!existingAsset) {
            req.flash(
                "error",
                "Asset not found or you do not have permission to edit it"
            );
            return res.redirect("/assets-details");
        }

        // Update the asset
        const updatedAsset = await Asset.findByIdAndUpdate(
            assetId,
            {
                type: value.type,
                provider: value.name,
                value: value.value,
                description: value.description || "",
                updatedAt: Date.now(),
            },
            { new: true, runValidators: true }
        );

        req.flash("success", "Asset updated successfully!");
        res.redirect("/assets-details");
    } catch (error) {
        console.error("Error updating asset:", error);

        // Handle validation errors
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map(
                (err) => err.message
            );
            req.flash("warning", messages.join(", "));
        } else if (error.code === 11000) {
            req.flash("warning", "Asset with this name already exists");
        } else {
            req.flash("error", "Failed to update asset. Please try again.");
        }

        res.redirect(`/edit-asset/${req.params.id}`);
    }
};
// Get all assets with filtering
exports.getAllAssets = async (req, res) => {
    try {
        const user = req.user;
        const {
            type,
            provider,
            minValue,
            maxValue,
            sort = "createdAt_desc",
        } = req.query;

        // Build query
        let query = { user: user.id,isDelete:false };

        if (type) {
            query.type = type;
        }

        if (provider) {
            query.provider = { $regex: provider, $options: "i" }; // Case-insensitive search
        }

        if (minValue || maxValue) {
            query.value = {};
            if (minValue) query.value.$gte = parseFloat(minValue);
            if (maxValue) query.value.$lte = parseFloat(maxValue);
        }

        // Build sort options
        let sortOptions = {};
        switch (sort) {
            case "createdAt_asc":
                sortOptions = { createdAt: 1 };
                break;
            case "value_desc":
                sortOptions = { value: -1 };
                break;
            case "value_asc":
                sortOptions = { value: 1 };
                break;
            case "provider_asc":
                sortOptions = { provider: 1 };
                break;
            case "provider_desc":
                sortOptions = { provider: -1 };
                break;
            default: // createdAt_desc
                sortOptions = { createdAt: -1 };
        }

        // Get assets from database
        const assets = await Asset.find(query).sort(sortOptions);

        // Calculate total value
        let totalValue = 0;
        assets.forEach((asset) => {
            totalValue += asset.value;
        });

        res.render("dashboard/assets", {
            title: "My Assets",
            user: req.user,
            assets: assets,
            totalValue: totalValue,
            selectedType: type,
            selectedProvider: provider,
            selectedMinValue: minValue,
            selectedMaxValue: maxValue,
            selectedSort: sort,
            success_mssg: req.flash("success"),
            error_mssg: req.flash("error"),
            warning_mssg: req.flash("warning"),
        });
    } catch (error) {
        console.error("Error fetching assets:", error);
        req.flash("error", "Failed to load assets");
        res.redirect("/dashboard");
    }
};

// Get single asset for API (for modal view)
exports.getAssetById = async (req, res) => {
    try {
        const user = req.user;
        const assetId = req.params.id;

        const asset = await Asset.findOne({
            _id: assetId,
            user: user.id,
            isDelete:false
        });

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: "Asset not found",
            });
        }

        res.json({
            success: true,
            asset: asset,
        });
    } catch (error) {
        console.error("Error fetching asset:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch asset",
        });
    }
};

// Delete asset
exports.deleteAsset = async (req, res) => {
    try {
        const user = req.user;
        const assetId = req.params.id;

        // Find and delete the asset
        const asset = await Asset.findByIdAndUpdate(assetId,{
           isDelete:true
        });

        if (!asset) {
            return res.status(404).json({
                success: false,
                message:
                    "Asset not found or you do not have permission to delete it",
            });
        }

        req.flash("success", "Asset deleted successfully");
        res.json({
            success: true,
            message: "Asset deleted successfully",
        });
    } catch (error) {
        console.error("Error deleting asset:", error);
        res.status(500).json({
            success: false,
            message: "Failed to delete asset",
        });
    }
};










exports.addDebtPage = async (req, res) => {
    try {
        const assets = await Asset.find({ user: req.user._id });
        res.render("dashboard/debts/adddebts", { assets, user: req.user });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};

exports.debts = async (req, res) => {
    try {
        const debts = await Debt.find({ user: req.user._id });
        res.render("dashboard/debts/debts", { debts, user: req.user });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};

// exports.addDebt = async (req, res) => {
//     try {
//         const debt = new Debt({
//             user: req.user._id,
//             ...req.validatedData.body,
//         });
//         await debt.save();
//         res.json({ success: true, message: "Debt added successfully" });
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// };


// @desc    Show all debts for a user
// @route   GET /debts
exports.getAllDebts = async (req, res) => {
  try {
    const debts = await Debt.find({ user: req.user.id }).sort({ createdAt: -1 });
    const totalDebt = debts.reduce((sum, debt) => sum + debt.amount, 0);
    
    // Calculate average interest rate
    let avgInterest = 0;
    if (debts.length > 0) {
      const totalInterest = debts.reduce((sum, debt) => sum + (debt.interestRate || 0), 0);
      avgInterest = totalInterest / debts.length;
    }
    
    // Calculate high priority debts
    const highPriorityDebts = debts.filter(d => d.amount > 10000).length;
    const progressPercent = debts.length > 0 ? (highPriorityDebts / debts.length) * 100 : 0;
    
    res.render('dashboard/debts/debts', {
      title: 'My Debts',
      debts,
      totalDebt,
      avgInterest: avgInterest.toFixed(1),
      highPriorityDebts,
      progressPercent: progressPercent.toFixed(1),
      success_mssg: req.flash('success'),
      error_mssg: req.flash('error'),
      warning_mssg: req.flash('warning')
    });
  } catch (error) {
    console.error('Error fetching debts:', error);
    req.flash('error', 'Failed to load debts');
    res.redirect('/dashboard');
  }
};

// @desc    Show add debt form
// @route   GET /debts/add
exports.showEditDebtForm = async (req, res) => {
  try {
    const debt = await Debt.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    });
console.log(debt);
    if (!debt) {
      req.flash('error', 'Debt not found');
      return res.redirect('/debts');
    }

    res.render('dashboard/debts/editdebts', {
      title: 'Edit Debt',
      debt,
      success_mssg: req.flash('success'),
      error_mssg: req.flash('error')
    });
  } catch (error) {
    console.error('Error fetching debt for edit:', error);
    req.flash('error', 'Failed to load debt for editing');
    res.redirect('/debts');
  }
};


// @desc    Add new debt
// @route   POST /debts/add
exports.addDebt = async (req, res) => {
  try {
    const { type, name, provider, amount, interestRate, description ,accountNumber} = req.body;
    // console.log(req.body)
    // Basic validation
    if (!type || !name || !amount) {
      req.flash('error', 'Type, name, and amount are required');
      return res.redirect('/debts/add');
    }
    
    // Check if debt with same name already exists for this user
    const existingDebt = await Debt.findOne({
      user: req.user.id,
      name: name.trim()
    });
    
    if (existingDebt) {
      req.flash('error', 'A debt with this name already exists');
      return res.redirect('/debts/add');
    }
    console.log("jdjzhf",{user: req.user.id,
      type,
      name: name.trim(),
      provider: provider.trim(),
      amount: parseFloat(amount),
      interestRate: interestRate ? parseFloat(interestRate) : 0,
      accountNumber: accountNumber ? accountNumber : "",
      description: description ? description.trim() : '',})
    // Create new debt
    const debt = new Debt({
      user: req.user.id,
      type,
      name: name.trim(),
      provider: provider.trim(),
      amount: parseFloat(amount),
      interestRate: interestRate ? parseFloat(interestRate) : 0,
      accountNumber: accountNumber ? accountNumber : "",
      description: description ? description.trim() : '',
    });
    
    await debt.save();
    
    req.flash('success', 'Debt added successfully!');
    res.redirect('/debts');
    
  } catch (error) {
    console.error('Error adding debt:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      req.flash('error', messages.join(', '));
    } else {
      req.flash('error', 'Failed to add debt');
    }
    
    // Preserve form input
    res.redirect('/debts/add');
  }
};


// Update debt
exports.updateDebt = async (req, res) => {
  try {
    const {
      type,
      name,
      provider,
      amount,
      interestRate,
      description,
      accountNumber,
      dueDate,
      minimumPayment,
      paymentFrequency,
      startDate,
      endDate,
      status
    } = req.body;

    // Validate required fields
    if (!type || !name || !provider || !amount) {
      req.flash('error', 'Please fill in all required fields');
      return res.redirect(`/debts/${req.params.id}/edit`);
    }

    const updatedDebt = await Debt.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      {
        type,
        name,
        provider,
        amount: parseFloat(amount),
        interestRate: interestRate ? parseFloat(interestRate) : 0,
        description,
        accountNumber,
        dueDate: dueDate || null,
        minimumPayment: minimumPayment ? parseFloat(minimumPayment) : 0,
        paymentFrequency: paymentFrequency || 'monthly',
        startDate: startDate || new Date(),
        endDate: endDate || null,
        status: status || 'active',
        updatedAt: new Date()
      },
      { new: true, runValidators: true }
    );

    if (!updatedDebt) {
      req.flash('error', 'Debt not found');
      return res.redirect('/debts');
    }

    req.flash('success', 'Debt updated successfully');
    res.redirect('/debts');
  } catch (error) {
    console.error('Error updating debt:', error);
    req.flash('error', 'Failed to update debt');
    res.redirect(`/debts/${req.params.id}/edit`);
  }
};

// Delete debt
exports.deleteDebt = async (req, res) => {
  try {
    const debt = await Debt.findOneAndDelete({ 
      _id: req.params.id, 
      user: req.user.id 
    });

    if (!debt) {
      req.flash('error', 'Debt not found');
      return res.redirect('/debts');
    }

    req.flash('success', 'Debt deleted successfully');
    res.redirect('/debts');
  } catch (error) {
    console.error('Error deleting debt:', error);
    req.flash('error', 'Failed to delete debt');
    res.redirect('/debts');
  }
};

// Record a payment
exports.recordPayment = async (req, res) => {
  try {
    const { paymentAmount, paymentDate, paymentMethod, notes } = req.body;

    if (!paymentAmount || !paymentDate) {
      req.flash('error', 'Please fill in payment amount and date');
      return res.redirect(`/debts/${req.params.id}`);
    }

    const debt = await Debt.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    });

    if (!debt) {
      req.flash('error', 'Debt not found');
      return res.redirect('/debts');
    }

    // Create payment record
    const payment = {
      amount: parseFloat(paymentAmount),
      date: new Date(paymentDate),
      method: paymentMethod || 'bank_transfer',
      notes: notes || '',
      recordedAt: new Date()
    };

    // Add payment to debt's payment history
    if (!debt.payments) {
      debt.payments = [];
    }
    debt.payments.push(payment);
    
    // Update remaining amount (optional - depends on your business logic)
    // debt.amount -= payment.amount;
    
    debt.updatedAt = new Date();
    await debt.save();

    req.flash('success', `Payment of £${payment.amount} recorded successfully`);
    res.redirect(`/debts/${req.params.id}`);
  } catch (error) {
    console.error('Error recording payment:', error);
    req.flash('error', 'Failed to record payment');
    res.redirect(`/debts/${req.params.id}`);
  }
};

// @desc    Get debt statistics
// @route   GET /debts/stats
exports.getDebtStats = async (req, res) => {
  try {
    const debts = await Debt.find({ user: req.user._id }).lean();
    
    const stats = {
      totalDebt: debts.reduce((sum, debt) => sum + debt.amount, 0),
      byType: {},
      withInterest: debts.filter(d => d.interestRate > 0).length,
      totalWithInterest: debts
        .filter(d => d.interestRate > 0)
        .reduce((sum, debt) => sum + debt.amount, 0),
      averageInterestRate: debts.length > 0 
        ? debts.reduce((sum, debt) => sum + (debt.interestRate || 0), 0) / debts.length
        : 0
    };
    
    // Group by type
    debts.forEach(debt => {
      if (!stats.byType[debt.type]) {
        stats.byType[debt.type] = {
          count: 0,
          total: 0,
          averageInterest: 0,
          debts: []
        };
      }
      stats.byType[debt.type].count++;
      stats.byType[debt.type].total += debt.amount;
      stats.byType[debt.type].debts.push(debt);
    });
    
    // Calculate average interest per type
    Object.keys(stats.byType).forEach(type => {
      const typeDebts = stats.byType[type].debts;
      stats.byType[type].averageInterest = typeDebts.length > 0
        ? typeDebts.reduce((sum, debt) => sum + (debt.interestRate || 0), 0) / typeDebts.length
        : 0;
    });
    
    res.render('user/debts/stats', {
      title: 'Debt Statistics',
      stats,
      debts
    });
    
  } catch (error) {
    console.error('Error fetching debt stats:', error);
    req.flash('error', 'Failed to load debt statistics');
    res.redirect('/debts');
  }
};

// @desc    Search debts
// @route   GET /debts/search
exports.searchDebts = async (req, res) => {
  try {
    const { q, type, minAmount, maxAmount } = req.query;
    const filter = { user: req.user._id };
    
    // Apply search filters
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { provider: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ];
    }
    
    if (type) {
      filter.type = type;
    }
    
    if (minAmount || maxAmount) {
      filter.amount = {};
      if (minAmount) filter.amount.$gte = parseFloat(minAmount);
      if (maxAmount) filter.amount.$lte = parseFloat(maxAmount);
    }
    
    const debts = await Debt.find(filter)
      .sort({ amount: -1 })
      .lean();
    
    res.render('user/debts/index', {
      title: 'Search Results',
      debts,
      totalDebt: debts.reduce((sum, debt) => sum + debt.amount, 0),
      searchQuery: q,
      searchType: type,
      searchMinAmount: minAmount,
      searchMaxAmount: maxAmount
    });
    
  } catch (error) {
    console.error('Error searching debts:', error);
    req.flash('error', 'Failed to search debts');
    res.redirect('/debts');
  }
};

// Get debt by ID
exports.getDebtById = async (req, res) => {
  try {
    const debt = await Debt.findOne({ 
      _id: req.params.id, 
      user: req.user.id 
    });

    if (!debt) {
      req.flash('error', 'Debt not found');
      return res.redirect('/debts');
    }

    // For API request
    if (req.headers.accept && req.headers.accept.includes('application/json')) {
      return res.json({ success: true, debt });
    }

    res.render('dashboard/debts/view-debt', {
      title: 'View Debt',
      debt,
      success_mssg: req.flash('success'),
      error_mssg: req.flash('error')
    });
  } catch (error) {
    console.error('Error fetching debt:', error);
    req.flash('error', 'Failed to load debt details');
    res.redirect('/debts');
  }
};

// Get debt statistics
exports.getDebtStatistics = async (req, res) => {
  try {
    const debts = await Debt.find({ user: req.user.id });
    
    const statistics = {
      totalDebts: debts.length,
      totalAmount: debts.reduce((sum, debt) => sum + debt.amount, 0),
      avgInterestRate: debts.length > 0 
        ? debts.reduce((sum, debt) => sum + (debt.interestRate || 0), 0) / debts.length 
        : 0,
      byType: {},
      byStatus: {},
      monthlyPayments: debts.reduce((sum, debt) => sum + (debt.minimumPayment || 0), 0)
    };

    // Group by type
    debts.forEach(debt => {
      statistics.byType[debt.type] = (statistics.byType[debt.type] || 0) + debt.amount;
      statistics.byStatus[debt.status] = (statistics.byStatus[debt.status] || 0) + 1;
    });

    // Get recent payments
    const recentPayments = [];
    debts.forEach(debt => {
      if (debt.payments && debt.payments.length > 0) {
        debt.payments.slice(-5).forEach(payment => {
          recentPayments.push({
            debtName: debt.name,
            amount: payment.amount,
            date: payment.date,
            method: payment.method
          });
        });
      }
    });

    // Sort recent payments by date
    recentPayments.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json({
      success: true,
      statistics,
      recentPayments: recentPayments.slice(0, 10)
    });
  } catch (error) {
    console.error('Error getting debt statistics:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to get debt statistics' 
    });
  }
};


// Export debts as CSV/PDF
exports.exportDebts = async (req, res) => {
  try {
    const debts = await Debt.find({ user: req.user.id });
    const format = req.params.format; // 'csv' or 'pdf'
    
    if (format === 'csv') {
      // Generate CSV
      const csvHeaders = ['Provider', 'Type', 'Amount', 'Interest Rate', 'Account Number', 'Status', 'Created Date'];
      const csvRows = debts.map(debt => [
        `"${debt.provider}"`,
        debt.type,
        debt.amount,
        debt.interestRate,
        `"${debt.accountNumber || ''}"`,
        debt.status,
        new Date(debt.createdAt).toLocaleDateString('en-GB')
      ]);
      
      const csvContent = [csvHeaders.join(','), ...csvRows].join('\n');
      
      res.header('Content-Type', 'text/csv');
      res.attachment('debts-export.csv');
      res.send(csvContent);
    } else if (format === 'pdf') {
      // For PDF, you would typically use a library like pdfkit or puppeteer
      // This is a simplified example
      res.status(200).json({
        success: true,
        message: 'PDF export functionality to be implemented',
        debts: debts.map(debt => ({
          provider: debt.provider,
          type: debt.type,
          amount: debt.amount,
          interestRate: debt.interestRate
        }))
      });
    } else {
      req.flash('error', 'Invalid export format');
      res.redirect('/debts');
    }
  } catch (error) {
    console.error('Error exporting debts:', error);
    req.flash('error', 'Failed to export debts');
    res.redirect('/debts');
  }
};




// insurence
// Show add insurance form
exports.showAddInsuranceForm = async (req, res) => {
  try {
    const { type } = req.query;
    
    res.render('dashboard/insurence/addinsurence', {
      title: 'Add Insurance',
      user: req.user,
      selectedType: type || '',
    //   insuranceSuggestions: insuranceSuggestions,
    //   commonProviders: commonProviders,
      success_mssg: req.flash('success'),
      error_mssg: req.flash('error'),
      warning_mssg: req.flash('warning')
    });
  } catch (error) {
    console.error('Error loading add insurance form:', error);
    req.flash('error', 'Failed to load form');
    res.redirect('/insurances');
  }
};
// Show edit insurance form
exports.editInsuranceForm = async (req, res) => {
  try {
    const insurance = await Insurance.findOne({
      _id: req.params.id,
      user: req.user.id
    });
    console.log(insurance)
    if (!insurance) {
      req.flash('error', 'Insurance policy not found');
      return res.redirect('/insurances');
    }
    
    res.render('dashboard/insurence/editinsurence', {
      title: 'Edit Insurance',
      user: req.user,
      insurance: insurance,
      success_mssg: req.flash('success'),
      error_mssg: req.flash('error'),
      warning_mssg: req.flash('warning')
    });
  } catch (error) {
    console.error('Error loading add insurance form:', error);
    req.flash('error', 'Failed to load form');
    res.redirect('/insurances');
  }
};

// Create new insurance
exports.createInsurance = async (req, res) => {
  try {
    const user = req.user;
    console.log(req.body)
    // Validate input
    const { error, value } = insuranceSchema.validate(req.body);
    
    if (error) {
      const messages = error.details.map((d) => d.message);
      req.flash("warning", messages.join(', '));
      return res.redirect("/add-insurance");
    }
    
    // Create new insurance
    const insurance = new Insurance({
      user: user.id,
      type: value.type,
      provider: value.provider,
      policyNumber: value.policyNumber,
      coverageAmount: value.coverageAmount,
      monthlyPremium: value.monthlyPremium,
      startDate: value.startDate,
      endDate: value.endDate,
      beneficiary: value.beneficiary || '',
      propertyAddress: value.propertyAddress || '',
      notes: value.notes || ''
    });
    
    await insurance.save();
    
    req.flash("success", 'Insurance added successfully!');
    return res.redirect("/insurances");
    
  } catch (error) {
    console.log(error)
    console.error('Error creating insurance:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      req.flash('warning', messages.join(', '));
    } else if (error.code === 11000) {
      req.flash('warning', 'Insurance policy with this number already exists');
    } else {
      req.flash('error', 'Failed to add insurance. Please try again.');
    }
    
    return res.redirect("/add-insurance");
  }
};
// Create new insurance
exports.editInsurance = async (req, res) => {
  try {
    const user = req.user;
    // console.log(req.body)
    const id=req.params.id
    // Validate input
    const { error, value } = insuranceSchema.validate(req.body);
    
    if (error) {
      const messages = error.details.map((d) => d.message);
      req.flash("warning", messages.join(', '));
    return res.redirect(`/edit/insurance/${id}`);
    }
    
    // Create new insurance
    const insurance = new Insurance.findByIdAndUpdate(id,{
      user: user.id,
      type: value.type,
      provider: value.provider,
      policyNumber: value.policyNumber,
      coverageAmount: value.coverageAmount,
      monthlyPremium: value.monthlyPremium,
      startDate: value.startDate,
      endDate: value.endDate,
      beneficiary: value.beneficiary || '',
      propertyAddress: value.propertyAddress || '',
      notes: value.notes || ''
    });
    
    await insurance.save();
    
    req.flash("success", 'Insurance edit successfully!');
    return res.redirect("/insurances");
    
  } catch (error) {
    console.log(error)
    console.error('Error edit insurance:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      req.flash('warning', messages.join(', '));
    } else if (error.code === 11000) {
      req.flash('warning', 'Insurance policy with this number already exists');
    } else {
      req.flash('error', 'Failed to add insurance. Please try again.');
    }
    
    return res.redirect(`/edit/insurance/${id}`);
  }
};

// Get all insurances

exports.getAllInsurances = async (req, res) => {
  try {
    const user = req.user;
    const { type, search, provider, status, sort } = req.query;
    
    // Build query
    let query = { user: user.id };
    
    if (type) {
      query.type = type;
    }
    
    if (provider) {
      query.provider = { $regex: provider, $options: 'i' };
    }
    
    if (search) {
      query.$or = [
        { provider: { $regex: search, $options: 'i' } },
        { policyNumber: { $regex: search, $options: 'i' } },
        { beneficiary: { $regex: search, $options: 'i' } },
        { propertyAddress: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Get insurances from database
    let insurances = await Insurance.find(query);
    
    // Apply status filter
    if (status) {
      const today = new Date();
      insurances = insurances.filter(insurance => {
        const startDate = new Date(insurance.startDate);
        const endDate = new Date(insurance.endDate);
        
        if (status === 'active') {
          return today >= startDate && today <= endDate;
        } else if (status === 'expired') {
          return today > endDate;
        } else if (status === 'upcoming') {
          return today < startDate;
        }
        return true;
      });
    }
    
    // Apply sorting
    if (sort) {
      const [field, order] = sort.split('_');
      insurances.sort((a, b) => {
        let valA, valB;
        
        if (field === 'coverage') {
          valA = a.coverageAmount;
          valB = b.coverageAmount;
        } else if (field === 'premium') {
          valA = a.monthlyPremium;
          valB = b.monthlyPremium;
        } else if (field === 'endDate') {
          valA = new Date(a.endDate);
          valB = new Date(b.endDate);
        } else if (field === 'createdAt') {
          valA = new Date(a.createdAt);
          valB = new Date(b.createdAt);
        }
        
        if (order === 'desc') {
          return valB - valA;
        } else {
          return valA - valB;
        }
      });
    }
    
    // Calculate totals
    let totalCoverage = 0;
    let totalMonthlyPremium = 0;
    let insuranceCountByType = {
      life_insurance: 0,
      home_insurance: 0,
      health_insurance: 0,
      car_insurance: 0,
      travel_insurance: 0,
      other: 0
    };
    
    insurances.forEach(insurance => {
      totalCoverage += insurance.coverageAmount;
      totalMonthlyPremium += insurance.monthlyPremium;
      insuranceCountByType[insurance.type]++;
    });
    
    res.render('dashboard/insurence/insurances', {
      title: 'My Insurances',
      user: req.user,
      insurances: insurances,
      totalCoverage: totalCoverage,
      totalMonthlyPremium: totalMonthlyPremium,
      insuranceCountByType: insuranceCountByType,
      selectedType: type || '',
      selectedProvider: provider || '',
      selectedSearch: search || '',
      selectedStatus: status || '',
      selectedSort: sort || 'createdAt_desc',
      success_mssg: req.flash('success'),
      error_mssg: req.flash('error'),
      warning_mssg: req.flash('warning')
    });
    
  } catch (error) {
    console.error('Error fetching insurances:', error);
    req.flash('error', 'Failed to load insurances');
    res.redirect('/dashboard');
  }
};

// Export functionality for CSV/PDF
exports.exportInsurances = async (req, res) => {
  try {
    const user = req.user;
    const { format } = req.query;
    const { type, provider, search } = req.query;
    
    // Build query
    let query = { user: user.id };
    
    if (type) {
      query.type = type;
    }
    
    if (provider) {
      query.provider = { $regex: provider, $options: 'i' };
    }
    
    if (search) {
      query.$or = [
        { provider: { $regex: search, $options: 'i' } },
        { policyNumber: { $regex: search, $options: 'i' } },
        { beneficiary: { $regex: search, $options: 'i' } },
        { propertyAddress: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Get insurances
    const insurances = await Insurance.find(query).sort({ createdAt: -1 });
    
    const typeLabels = {
      life_insurance: 'Life Insurance',
      home_insurance: 'Home Insurance',
      health_insurance: 'Health Insurance',
      car_insurance: 'Car Insurance',
      travel_insurance: 'Travel Insurance',
      other: 'Other Insurance'
    };
    
    if (format === 'csv') {
      // Prepare CSV data
      const csvData = [
        ['Provider', 'Policy Number', 'Type', 'Coverage Amount (£)', 'Monthly Premium (£)', 'Start Date', 'End Date', 'Beneficiary/Address', 'Status']
      ];
      
      const today = new Date();
      
      insurances.forEach(insurance => {
        const startDate = new Date(insurance.startDate);
        const endDate = new Date(insurance.endDate);
        
        let status = '';
        if (today > endDate) {
          status = 'Expired';
        } else if (today >= startDate && today <= endDate) {
          status = 'Active';
        } else {
          status = 'Upcoming';
        }
        
        csvData.push([
          insurance.provider,
          insurance.policyNumber,
          typeLabels[insurance.type],
          insurance.coverageAmount,
          insurance.monthlyPremium,
          new Date(insurance.startDate).toLocaleDateString('en-GB'),
          new Date(insurance.endDate).toLocaleDateString('en-GB'),
          insurance.beneficiary || insurance.propertyAddress || '',
          status
        ]);
      });
      
      // Convert to CSV string
      const csvContent = csvData.map(row => 
        row.map(cell => `"${cell}"`).join(',')
      ).join('\n');
      
      res.header('Content-Type', 'text/csv');
      res.attachment(`insurance-portfolio_${new Date().toISOString().split('T')[0]}.csv`);
      res.send(csvContent);
      
    } else if (format === 'pdf') {
      // For PDF, you would use a PDF generation library like pdfkit
      // This is a simplified version - you might want to implement actual PDF generation
      
      // You can install pdfkit: npm install pdfkit
      // Then implement proper PDF generation here
      
      res.status(200).json({
        success: true,
        message: 'PDF export would be implemented here',
        data: insurances
      });
      
    } else {
      res.status(400).json({
        success: false,
        message: 'Invalid export format'
      });
    }
    
  } catch (error) {
    console.error('Error exporting insurances:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export insurances'
    });
  }
};
// utilites

// add


/**
 * POST /dashboard/utilites/addutlities - Create a new utility
 */
exports.createUtility = async (req, res) => {
    try {
        const userId = req.user.id; // Assuming user is authenticated and user ID is available
        const {
            type,
            provider,
            accountNumber,
            amount,
            billingPeriod = 'monthly',
            paymentDate,
            paymentMethod,
            usage,
            meterReading,
            description,
            billingAddress
        } = req.body;

        // Validate required fields
        const errors = [];
        
        if (!type || !type.trim()) {
            errors.push({ field: 'type', message: 'Utility type is required' });
        }

        if (!provider || !provider.trim()) {
            errors.push({ field: 'provider', message: 'Utility provider is required' });
        }

        if (!accountNumber || !accountNumber.trim()) {
            errors.push({ field: 'accountNumber', message: 'Account number/name is required' });
        } else if (accountNumber.trim().length < 2) {
            errors.push({ field: 'accountNumber', message: 'Account name must be at least 2 characters' });
        } else if (accountNumber.trim().length > 50) {
            errors.push({ field: 'accountNumber', message: 'Account name cannot exceed 50 characters' });
        }

        if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
            errors.push({ field: 'amount', message: 'Valid bill amount is required' });
        }

        if (!paymentDate) {
            errors.push({ field: 'paymentDate', message: 'Payment date is required' });
        } else {
            const selectedDate = new Date(paymentDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate < today) {
                errors.push({ field: 'paymentDate', message: 'Payment date cannot be in the past' });
            }
        }

        if (description && description.length > 500) {
            errors.push({ field: 'description', message: 'Description cannot exceed 500 characters' });
        }

        // If there are validation errors, return to form with errors
        if (errors.length > 0) {
            return res.render('dashboard/utilites/addutlities', {
                title: 'Add Utility',
                success_mssg: null,
                error_mssg: errors[0].message, // Show first error
                warning_mssg: null,
                oldInput: req.body, // Pass back form data
                errors: errors // Pass all errors for field highlighting
            });
        }

        // Map form type to schema utilityType (energy/water)
        let utilityType;
        switch (type.toLowerCase()) {
            case 'energy':
            case 'electricity':
            case 'gas':
                utilityType = 'energy';
                break;
            case 'water':
                utilityType = 'water';
                break;
            default:
                utilityType = 'other';
        }

        // Calculate average monthly bill based on billing period
        let averageMonthlyBill = parseFloat(amount);
        switch (billingPeriod) {
            case 'quarterly':
                averageMonthlyBill = parseFloat(amount) / 3;
                break;
            case 'annually':
                averageMonthlyBill = parseFloat(amount) / 12;
                break;
            case 'monthly':
            default:
                averageMonthlyBill = parseFloat(amount);
        }

        // Parse billing address if provided
        let parsedBillingAddress = {};
        if (billingAddress) {
            if (typeof billingAddress === 'string') {
                try {
                    parsedBillingAddress = JSON.parse(billingAddress);
                } catch (err) {
                    // If string parsing fails, treat as object or use default
                    parsedBillingAddress = {
                        street: '',
                        city: '',
                        postcode: '',
                        country: 'UK'
                    };
                }
            } else {
                parsedBillingAddress = billingAddress;
            }
        }

        // Extract billing day from payment date
        const paymentDateObj = new Date(paymentDate);
        const billingDay = paymentDateObj.getDate();

        // Create new utility
        const utility = new Utility({
            userId: userId,
            utilityType: utilityType,
            provider: provider.trim(),
            accountNumber: accountNumber.trim(),
            accountHolder: req.user.name || 'User', // Assuming user model has name
            billingAddress: parsedBillingAddress,
            billingDay: billingDay,
            averageMonthlyBill: averageMonthlyBill,
            // Additional fields not in schema but we can store in metadata or extend schema
            metadata: {
                type: type.trim(),
                billingPeriod: billingPeriod,
                nextPaymentDate: paymentDate,
                paymentMethod: paymentMethod,
                usage: usage,
                meterReading: meterReading,
                description: description
            }
        });

        // Save to database
        await utility.save();

        // Success - redirect with success message
        req.flash('success', `Utility "${provider}" added successfully!`);
        return res.redirect('/utilities');

    } catch (error) {
        console.log('Error creating utility:', error);
        
        // Handle duplicate key error
        if (error.code === 11000) {
            return res.render('dashboard/utilites/addutlities', {
                title: 'Add Utility',
                success_mssg: null,
                error_mssg: 'A utility with this account number already exists',
                warning_mssg: null,
                oldInput: req.body,
                errors: [{ field: 'accountNumber', message: 'Account number already exists' }]
            });
        }

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const errors = [];
            for (const field in error.errors) {
                errors.push({
                    field: field,
                    message: error.errors[field].message
                });
            }
            
            return res.render('dashboard/utilites/addutlities', {
                title: 'Add Utility',
                success_mssg: null,
                error_mssg: 'Please fix the validation errors',
                warning_mssg: null,
                oldInput: req.body,
                errors: errors
            });
        }

        // Generic error
        return res.render('dashboard/utilites/addutlities', {
            title: 'Add Utility',
            success_mssg: null,
            error_mssg: 'An error occurred while adding the utility. Please try again.',
            warning_mssg: null,
            oldInput: req.body,
            errors: []
        });
    }
};

/**
 * GET /dashboard/utilites/addutlities - Show add utility form
 */
exports.showAddForm = (req, res) => {
    res.render('dashboard/debts/adddebts', {
        title: 'Add Utility',
        success_mssg: null,
        error_mssg: null,
        warning_mssg: null,
        oldInput: {},
        errors: []
    });
};

/**
 * GET /utilities - List all utilities for user
 */
// controllers/utilityController.js

/**
 * GET /utilities - Dashboard with filters
 */
exports.utiltyesdetails = async (req, res) => {
    try {
        const userId = req.user.id;
        const {
            type,
            provider,
            status,
            dateRange,
            minBill,
            maxBill,
            sort
        } = req.query;

        // Build query
        let query = { userId: userId };
        
        // Filter by utility type
        if (type) {
            query.utilityType = type;
        }
        
        // Filter by provider (case-insensitive)
        if (provider) {
            query.provider = { $regex: provider, $options: 'i' };
        }
        
        // Filter by status
        if (status) {
            query.isActive = status === 'active';
        }
        
        // Filter by date range
        if (dateRange) {
            const [startDateStr, endDateStr] = dateRange.split(' - ');
            const startDate = new Date(startDateStr.split('/').reverse().join('-'));
            const endDate = new Date(endDateStr.split('/').reverse().join('-'));
            endDate.setHours(23, 59, 59, 999);
            
            query.addedDate = {
                $gte: startDate,
                $lte: endDate
            };
        }
        
        // Filter by bill amount
        if (minBill || maxBill) {
            query.averageMonthlyBill = {};
            if (minBill) query.averageMonthlyBill.$gte = parseFloat(minBill);
            if (maxBill) query.averageMonthlyBill.$lte = parseFloat(maxBill);
        }

        // Build sort options
        let sortOptions = {};
        switch(sort) {
            case 'createdAt_asc':
                sortOptions.addedDate = 1;
                break;
            case 'bill_desc':
                sortOptions.averageMonthlyBill = -1;
                break;
            case 'bill_asc':
                sortOptions.averageMonthlyBill = 1;
                break;
            case 'provider_asc':
                sortOptions.provider = 1;
                break;
            case 'provider_desc':
                sortOptions.provider = -1;
                break;
            default: // createdAt_desc
                sortOptions.addedDate = -1;
        }

        // Execute query
        const utilities = await Utility.find(query)
            .sort(sortOptions)
            .lean()
            .exec();

        // Calculate statistics
        const totalMonthlyBill = utilities.reduce((sum, utility) => sum + utility.averageMonthlyBill, 0);
        const activeCount = utilities.filter(utility => utility.isActive).length;
        res.render('dashboard/utilites/list', {
            title: 'My Utilities',
            utilities: utilities,
            totalMonthlyBill: totalMonthlyBill,
            activeCount: activeCount,
            selectedType: type,
            selectedProvider: provider,
            selectedStatus: status,
            selectedMinBill: minBill,
            selectedMaxBill: maxBill,
            selectedSort: sort,
            success_mssg: req.flash('success'),
            error_mssg: req.flash('error'),
            warning_mssg: req.flash('warning')
        });

    } catch (error) {
        console.error('Error fetching utilities:', error);
        res.render('dashboard/utilites/list', {
            title: 'My Utilities',
            utilities: [],
            totalMonthlyBill: 0,
            activeCount: 0,
            selectedType: null,
            selectedProvider: null,
            selectedStatus: null,
            selectedMinBill: null,
            selectedMaxBill: null,
            selectedSort: null,
            success_mssg: null,
            error_mssg: 'Error loading utilities',
            warning_mssg: null
        });
    }
};

/**
 * GET /api/utilities/:id - Get utility details (API)
 */
exports.getUtilityDetails = async (req, res) => {
    try {
        const userId = req.user.id;
        const utilityId = req.params.id;

        const utility = await Utility.findOne({
            _id: utilityId,
            userId: userId
        }).lean();

        if (!utility) {
            return res.status(404).json({
                success: false,
                message: 'Utility not found'
            });
        }

        res.json({
            success: true,
            utility: utility
        });

    } catch (error) {
        console.error('Error fetching utility details:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching utility details'
        });
    }
};

/**
 * GET /utilities/:id/download - Download utility as PDF
 */
exports.downloadUtility = async (req, res) => {
    try {
        const userId = req.user._id;
        const utilityId = req.params.id;

        const utility = await Utility.findOne({
            _id: utilityId,
            userId: userId
        }).lean();

        if (!utility) {
            req.flash('error', 'Utility not found');
            return res.redirect('/utilities');
        }

        // Here you would generate a PDF using a library like puppeteer, pdfkit, etc.
        // For now, we'll just return JSON
        res.json({
            success: true,
            utility: utility,
            message: 'PDF download would be generated here'
        });

    } catch (error) {
        console.error('Error downloading utility:', error);
        res.status(500).json({
            success: false,
            message: 'Error downloading utility'
        });
    }
};
exports.listUtilities = async (req, res) => {
    try {
        const userId = req.user._id;
        const utilities = await Utility.find({ userId: userId })
            .sort({ addedDate: -1 })
            .exec();

        res.render('dashboard/utilites/list', {
            title: 'My Utilities',
            utilities: utilities,
            success_mssg: req.flash('success'),
            error_mssg: req.flash('error'),
            warning_mssg: req.flash('warning')
        });
    } catch (error) {
        console.error('Error fetching utilities:', error);
        res.render('dashboard/utilites/list', {
            title: 'My Utilities',
            utilities: [],
            success_mssg: null,
            error_mssg: 'Error loading utilities',
            warning_mssg: null
        });
    }
};

/**
 * POST /utilities/:id/delete - Delete a utility
 */
exports.deleteUtility = async (req, res) => {
    try {
        const userId = req.user._id;
        const utilityId = req.params.id;

        // Verify ownership and delete
        const result = await Utility.findOneAndDelete({
            _id: utilityId,
            userId: userId
        });

        if (!result) {
            req.flash('error', 'Utility not found or you do not have permission to delete it');
            return res.redirect('/utilities');
        }

        req.flash('success', 'Utility deleted successfully');
        return res.redirect('/utilities');

    } catch (error) {
        console.error('Error deleting utility:', error);
        req.flash('error', 'Error deleting utility');
        return res.redirect('/utilities');
    }
};


/**
 * GET /utilities/:id/edit - Show edit form
 */
exports.showEditForm = async (req, res) => {
    try {
        const userId = req.user.id;
        const utilityId = req.params.id;

        const utility = await Utility.findOne({
            _id: utilityId,
            userId: userId
        });

        if (!utility) {
            req.flash('error', 'Utility not found');
            return res.redirect('/utilities');
        }

        res.render('dashboard/utilites/edit', {
            title: 'Edit Utility',
            utility: utility,
            success_mssg: null,
            error_mssg: null,
            warning_mssg: null,
            oldInput: {},
            errors: []
        });

    } catch (error) {
        console.error('Error fetching utility for edit:', error);
        req.flash('error', 'Error loading utility');
        return res.redirect('/utilities');
    }
};

/**
 * PUT /utilities/:id/edit - Update utility
 */
exports.updateUtility = async (req, res) => {
    try {
        const userId = req.user.id;
        const utilityId = req.params.id;
        const {
            type,
            provider,
            accountNumber,
            accountHolder,
            amount,
            billingPeriod = 'monthly',
            billingAddress,
            paymentDate,
            paymentMethod,
            usage,
            meterReading,
            description,
            billingDay,
            isActive
        } = req.body;

        // Validate required fields
        const errors = [];
        
        if (!type || !type.trim()) {
            errors.push({ field: 'type', message: 'Utility type is required' });
        }

        if (!provider || !provider.trim()) {
            errors.push({ field: 'provider', message: 'Utility provider is required' });
        }

        if (!accountNumber || !accountNumber.trim()) {
            errors.push({ field: 'accountNumber', message: 'Account number/name is required' });
        } else if (accountNumber.trim().length < 2) {
            errors.push({ field: 'accountNumber', message: 'Account name must be at least 2 characters' });
        } else if (accountNumber.trim().length > 50) {
            errors.push({ field: 'accountNumber', message: 'Account name cannot exceed 50 characters' });
        }

        if (!accountHolder || !accountHolder.trim()) {
            errors.push({ field: 'accountHolder', message: 'Account holder name is required' });
        }

        if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
            errors.push({ field: 'amount', message: 'Valid bill amount is required' });
        }

        if (!paymentDate) {
            errors.push({ field: 'paymentDate', message: 'Payment date is required' });
        } else {
            const selectedDate = new Date(paymentDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate < today) {
                errors.push({ field: 'paymentDate', message: 'Payment date cannot be in the past' });
            }
        }

        if (description && description.length > 500) {
            errors.push({ field: 'description', message: 'Description cannot exceed 500 characters' });
        }

        // If there are validation errors, return to form with errors
        if (errors.length > 0) {
            // Fetch utility again to show in form
            const utility = await Utility.findOne({
                _id: utilityId,
                userId: userId
            });

            if (!utility) {
                req.flash('error', 'Utility not found');
                return res.redirect('/utilities');
            }

            return res.render('dashboard/utilities/edit', {
                title: 'Edit Utility',
                utility: utility,
                success_mssg: null,
                error_mssg: errors[0].message,
                warning_mssg: null,
                oldInput: req.body,
                errors: errors
            });
        }

        // Map form type to schema utilityType
        let utilityType;
        switch (type.toLowerCase()) {
            case 'energy':
            case 'electricity':
            case 'gas':
                utilityType = 'energy';
                break;
            case 'water':
                utilityType = 'water';
                break;
            default:
                utilityType = 'other';
        }

        // Calculate average monthly bill based on billing period
        let averageMonthlyBill = parseFloat(amount);
        switch (billingPeriod) {
            case 'quarterly':
                averageMonthlyBill = parseFloat(amount) / 3;
                break;
            case 'annually':
                averageMonthlyBill = parseFloat(amount) / 12;
                break;
            case 'monthly':
            default:
                averageMonthlyBill = parseFloat(amount);
        }

        // Parse billing address
        let parsedBillingAddress = {};
        if (billingAddress) {
            parsedBillingAddress = {
                street: billingAddress.street || '',
                city: billingAddress.city || '',
                postcode: billingAddress.postcode || '',
                country: billingAddress.country || 'UK'
            };
        }

        // Extract billing day from payment date if not provided
        let parsedBillingDay = billingDay;
        if (!parsedBillingDay && paymentDate) {
            const paymentDateObj = new Date(paymentDate);
            parsedBillingDay = paymentDateObj.getDate();
        }

        // Prepare metadata
        const metadata = {
            type: type.trim(),
            billingPeriod: billingPeriod,
            nextPaymentDate: paymentDate,
            paymentMethod: paymentMethod || '',
            usage: usage || '',
            meterReading: meterReading || '',
            description: description || ''
        };

        // Update utility
        const updatedUtility = await Utility.findOneAndUpdate(
            { _id: utilityId, userId: userId },
            {
                utilityType: utilityType,
                provider: provider.trim(),
                accountNumber: accountNumber.trim(),
                accountHolder: accountHolder.trim(),
                billingAddress: parsedBillingAddress,
                billingDay: parsedBillingDay,
                averageMonthlyBill: averageMonthlyBill,
                isActive: isActive === 'true' || isActive === true,
                metadata: metadata,
                updatedAt: Date.now()
            },
            { new: true, runValidators: true }
        );

        if (!updatedUtility) {
            req.flash('error', 'Utility not found or you do not have permission to update it');
            return res.redirect('/utilities');
        }

        req.flash('success', `Utility "${provider}" updated successfully!`);
        return res.redirect('/utilities');

    } catch (error) {
        console.error('Error updating utility:', error);
        
        // Handle validation errors
        if (error.name === 'ValidationError') {
            const errors = [];
            for (const field in error.errors) {
                errors.push({
                    field: field,
                    message: error.errors[field].message
                });
            }
            
            // Fetch utility again to show in form
            const utility = await Utility.findOne({
                _id: req.params.id,
                userId: req.user.id
            });

            if (!utility) {
                req.flash('error', 'Utility not found');
                return res.redirect('/utilities');
            }

            return res.render('dashboard/utilities/edit', {
                title: 'Edit Utility',
                utility: utility,
                success_mssg: null,
                error_mssg: 'Please fix the validation errors',
                warning_mssg: null,
                oldInput: req.body,
                errors: errors
            });
        }

        // Handle duplicate key error
        if (error.code === 11000) {
            req.flash('error', 'A utility with this account number already exists');
            return res.redirect(`/utilities/${req.params.id}/edit`);
        }

        // Generic error
        req.flash('error', 'An error occurred while updating the utility. Please try again.');
        return res.redirect(`/utilities/${req.params.id}/edit`);
    }
};