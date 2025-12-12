const AboutUs = require("../models/AboutUs");
const Blog = require("../models/Blog");
const FAQ = require("../models/FAQ");
const PrivacyPolicy = require("../models/privacypolicy");

exports.index = async (req, res) => {
    try {
        const blogs = await Blog.find({ status: "active" }).limit(3);
        const faqs = await FAQ.find().limit(5);
        
        return res.render("index", { blogs, faqs,user:req.user ,page: "home",});
    } catch (error) {
        console.log(error);
        res.status(500).render("error", { message: error.message });
    }
};
exports.about = async (req, res) => {
    const story = await AboutUs.findOne({ section: "history" })
    const mission = await AboutUs.findOne({ section: "mission" })
    const vission = await AboutUs.findOne({ section: "vision" })
    const history = await AboutUs.findOne({ section: "story" })
    // const story=await AboutUs.findOne({section:"story"})
    // console.log(story)
    return res.render("about", {
        story, mission,
        vission,
        history,
        user:req.user,page: "about"
    });
};
exports.supportdata = async (req, res) => {
    try {
        // console.log(req.body);

        await Support.create(req.body);
        req.flash("success", "Thank you for contacting us. Our team will reach out to you shortly.");
        return res.redirect("/support");

    } catch (error) {
        console.log(error);
    }
};
exports.support = async (req, res) => {
    try {

        return res.render('support',{user:req.user,page: "support",})
    } catch (error) {
        console.log(error);
    }
};
exports.dataprivacy = async (req, res) => {
    const datapolicy=await PrivacyPolicy.findOne({
        policyType: 'datapolicy'
    })
    res.render("dataprivacy",{datapolicy,user:req.user,page:'policies'});
};
exports.tamsandconditions = async (req, res) => {
    const termsandconditions=await PrivacyPolicy.findOne({
        policyType: 'termsandconditions'
    })
    res.render("tamsandconditions",{termsandconditions,user:req.user,page:'policies'});
};
exports.privacypolicy = async (req, res) => {
    const privacypolicy=await PrivacyPolicy.findOne({
        policyType: 'privacypolicy'
    })
    res.render("privacyplicy",{privacypolicy,user:req.user,page:'policies'});
};
exports.blogs = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = 12; // Number of blogs per page
        const skip = (page - 1) * limit;

        // Get total count for pagination
        const totalBlogs = await Blog.countDocuments({ status: "active" });
        const totalPages = Math.ceil(totalBlogs / limit);

        // Get blogs with pagination
        const blogs = await Blog.find({ status: "active" })
            .sort("-createdAt")
            .skip(skip)
            .limit(limit);

        res.render("blogs", {
            blogs,
            currentPage: page,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
            nextPage: page + 1,
            prevPage: page - 1,
            user:req.user,
            page: "blogs",
        });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};
exports.blogDetail = async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);
        // console.log(blog)
        if (!blog) {
            return res.status(404).render("error", { message: "Blog not found" });
        }

        // Get related blogs
        const relatedBlogs = await Blog.find({
            _id: { $ne: blog._id },
            status: "active",
            subject: blog.subject // Same category
        })
            .limit(3)
            .sort("-createdAt");
        res.render("blog-detail", {
            blog,
            relatedBlogs,
            user:req.user, page: "blogs",
        });
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};
exports.faqs = async (req, res) => {
    try {
        const faqs = await FAQ.find().sort("order");
        res.render("faqs", { faqs,user:req.user ,page: "faqs"});
    } catch (error) {
        res.status(500).render("error", { message: error.message });
    }
};
